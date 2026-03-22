import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchProducts = createAsyncThunk('products/fetch', async (params) =>
  (await api.get('/products', { params })).data);

export const fetchProduct = createAsyncThunk('products/fetchOne', async (id) =>
  (await api.get(`/products/${id}`)).data);

export const fetchCategories = createAsyncThunk('products/categories', async () =>
  (await api.get('/products/categories')).data);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [], total: 0, pages: 1, current: null,
    categories: [], loading: false, error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending,    (state) => { state.loading = true; })
      .addCase(fetchProducts.fulfilled,  (state, { payload }) => {
        state.loading = false;
        state.items = payload.products;
        state.total  = payload.total;
        state.pages  = payload.pages;
      })
      .addCase(fetchProducts.rejected,   (state, { error }) => { state.loading = false; state.error = error.message; })
      .addCase(fetchProduct.fulfilled,   (state, { payload }) => { state.current = payload; })
      .addCase(fetchCategories.fulfilled,(state, { payload }) => { state.categories = payload; });
  },
});

export default productSlice.reducer;
