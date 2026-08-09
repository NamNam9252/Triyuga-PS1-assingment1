import { configureStore } from '@reduxjs/toolkit';
import { productsApi } from './apiSlice';
import cartReducer from './cartSlice';

export const store = configureStore({
  reducer: {
    // RTK Query reducer — auto-manages cache, loading, errors
    [productsApi.reducerPath]: productsApi.reducer,
    cart: cartReducer,
  },
  // RTK Query middleware — enables caching, polling, invalidation
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(productsApi.middleware),
});
