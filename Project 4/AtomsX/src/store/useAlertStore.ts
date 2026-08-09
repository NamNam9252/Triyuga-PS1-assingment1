import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { WeatherAlert, AlertHistoryEntry, AlertMetric } from '../types/weather';
import type { WeatherBundle } from '../types/weather';

interface AlertState {
  alerts: WeatherAlert[];
  history: AlertHistoryEntry[];
  notificationsEnabled: boolean;
  hasHydrated: boolean;

  addAlert: (alert: Omit<WeatherAlert, 'id' | 'createdAt'>) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  evaluateAlerts: (weather: WeatherBundle) => void;
  evaluateAllCityAlerts: (weatherByCity: Record<string, WeatherBundle>) => void;
  clearHistory: () => void;
}

function getMetricValue(metric: AlertMetric, weather: WeatherBundle): number {
  const { current, hourly } = weather;
  switch (metric) {
    case 'rain':
      return Math.max(...hourly.slice(0, 8).map((h) => h.pop)) * 100;
    case 'temperature':
      return current.temp;
    case 'wind':
      return current.windSpeed * 3.6;
    case 'uv':
      return current.uvIndex;
  }
}

function metricLabel(metric: AlertMetric): string {
  const labels: Record<AlertMetric, string> = {
    rain: 'Rain probability',
    temperature: 'Temperature',
    wind: 'Wind speed',
    uv: 'UV index',
  };
  return labels[metric];
}

function unit(metric: AlertMetric): string {
  const units: Record<AlertMetric, string> = {
    rain: '%',
    temperature: '°C',
    wind: ' km/h',
    uv: '',
  };
  return units[metric];
}

/** Play a short alert chime using Web Audio API */
function playAlertSound(): void {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;

    // Two-tone chime: C5 then E5
    const frequencies = [523.25, 659.25];
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, now + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.4);
    });

    // Clean up after sound finishes
    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Web Audio not available — silent fallback
  }
}

async function sendNotification(title: string, body: string): Promise<void> {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/favicon.svg',
      tag: `atmosx-${Date.now()}`,
      requireInteraction: true,
    });
    playAlertSound();
  }
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set, get) => ({
      alerts: [],
      history: [],
      notificationsEnabled: false,
      hasHydrated: false,

      addAlert: (alert) => {
        const newAlert: WeatherAlert = {
          ...alert,
          id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
          createdAt: Date.now(),
        };
        set((s) => ({ alerts: [...s.alerts, newAlert] }));
      },

      removeAlert: (id) => {
        set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) }));
      },

      toggleAlert: (id) => {
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
        }));
      },

      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      evaluateAlerts: (weather) => {
        const { alerts, notificationsEnabled, history } = get();
        const newHistory: AlertHistoryEntry[] = [];

        for (const alert of alerts) {
          if (!alert.enabled) continue;
          const value = getMetricValue(alert.metric, weather);
          const triggered =
            alert.operator === 'above' ? value > alert.threshold : value < alert.threshold;

          if (triggered) {
            const recentlyFired = history.some(
              (h) => h.alertId === alert.id && Date.now() - h.firedAt < 3600000,
            );
            if (recentlyFired) continue;

            const message = `${metricLabel(alert.metric)} is ${Math.round(value * 10) / 10}${unit(alert.metric)} (${alert.operator} ${alert.threshold}${unit(alert.metric)}) in ${weather.current.cityName}`;
            newHistory.push({
              id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
              alertId: alert.id,
              alertName: alert.name,
              message,
              firedAt: Date.now(),
            });

            if (notificationsEnabled) {
              sendNotification(`AtmosX Alert: ${alert.name}`, message);
            }
          }
        }

        if (newHistory.length) {
          set((s) => ({ history: [...newHistory, ...s.history].slice(0, 100) }));
        }
      },

      clearHistory: () => set({ history: [] }),

      evaluateAllCityAlerts: (weatherByCity) => {
        for (const weather of Object.values(weatherByCity)) {
          get().evaluateAlerts(weather);
        }
      },
    }),
    {
      name: 'atmosx-alerts',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        alerts: state.alerts,
        history: state.history,
        notificationsEnabled: state.notificationsEnabled,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}
