import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// ─── RTK Query API Slice ─────────────────────────────────
// Replaces productsSlice + createAsyncThunk with a declarative
// API definition. RTK Query auto-generates hooks, manages
// caching, loading states, and request deduplication.

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5000/api' }),
  tagTypes: ['Products'],
  endpoints: (builder) => ({
    // GET /api/products
    getProducts: builder.query({
      query: () => '/products',
      providesTags: ['Products'],
    }),
  }),
});

// Auto-generated React hook — replaces manual dispatch + useSelector + useEffect
export const { useGetProductsQuery } = productsApi;
