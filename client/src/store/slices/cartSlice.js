import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCart     = createAsyncThunk('cart/fetch',   async () => (await api.get('/cart')).data);
export const addToCart     = createAsyncThunk('cart/add',     async (payload) => (await api.post('/cart', payload)).data);
export const updateItem    = createAsyncThunk('cart/update',  async ({ productId, quantity }) =>
  (await api.put(`/cart/${productId}`, { quantity })).data);
export const clearCart     = createAsyncThunk('cart/clear',   async () => { await api.delete('/cart'); return { items: [] }; });

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled,  (state, { payload }) => { state.items = payload.items || []; state.loading = false; })
      .addCase(addToCart.fulfilled,  (state, { payload }) => { state.items = payload.items || []; })
      .addCase(updateItem.fulfilled, (state, { payload }) => { state.items = payload.items || []; })
      .addCase(clearCart.fulfilled,  (state) => { state.items = []; })
      .addMatcher((action) => action.type.endsWith('/pending') && action.type.startsWith('cart'),
        (state) => { state.loading = true; })
      .addMatcher((action) => action.type.endsWith('/fulfilled') && action.type.startsWith('cart'),
        (state) => { state.loading = false; });
  },
});

export default cartSlice.reducer;
