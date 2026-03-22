import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', userData);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout').catch(() => {});
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data;
  } catch {
    return rejectWithValue(null);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, error: null, initialized: false },
  reducers: { clearError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(login.pending,    pending)
      .addCase(login.fulfilled,  (state, { payload }) => { state.loading = false; state.user = payload; })
      .addCase(login.rejected,   rejected)
      .addCase(register.pending,    pending)
      .addCase(register.fulfilled,  (state, { payload }) => { state.loading = false; state.user = payload; })
      .addCase(register.rejected,   rejected)
      .addCase(logout.fulfilled,    (state) => { state.user = null; })
      .addCase(fetchMe.fulfilled,   (state, { payload }) => { state.user = payload; state.initialized = true; })
      .addCase(fetchMe.rejected,    (state) => { state.initialized = true; });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
