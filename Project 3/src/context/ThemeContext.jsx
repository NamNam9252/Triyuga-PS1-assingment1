import { createContext, useReducer, useEffect } from 'react';

export const ThemeContext = createContext(null);

// ─── Reducer ─────────────────────────────────────────────
const themeReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'SET_THEME':
      return { theme: action.payload };
    default:
      return state;
  }
};

// ─── Provider ────────────────────────────────────────────
export function ThemeProvider({ children }) {
  const savedTheme = localStorage.getItem('shop_theme') || 'dark';
  const [state, dispatch] = useReducer(themeReducer, { theme: savedTheme });

  // Apply theme to DOM and persist
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('shop_theme', state.theme);
  }, [state.theme]);

  const toggleTheme = () => dispatch({ type: 'TOGGLE_THEME' });
  const setTheme = (theme) => dispatch({ type: 'SET_THEME', payload: theme });

  return (
    <ThemeContext.Provider value={{ theme: state.theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
