import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as loginApi, logout as logoutApi } from '../../api/auth';
import { ApiResponse } from '../../api/nativeAxios';

type AuthError = {
  message?: string;
  errorCode?: string;
};

type LoginResult = {
  user: any | null;
  permissions: string[];
  token: string | null;
};

export type AuthState = {
  isAuth: boolean;
  jobId: string | number | null;
  email: string | null;
  roleAr: string | null;
  roleEn: string | null;
  departmentAr: string | null;
  departmentEn: string | null;
  permissions: string[];
  user: any | null;
  loading: boolean;
  error: string | null;
  errorCode: string | null;
};

const initialState: AuthState = {
  isAuth: false,
  jobId: null,
  email: null,
  roleAr: null,
  roleEn: null,
  departmentAr: null,
  departmentEn: null,
  permissions: [],
  user: null,
  loading: false,
  error: null,
  errorCode: null,
};

// Async thunk: login using API, persist token in AsyncStorage
export const loginAsync = createAsyncThunk<
  LoginResult,
  { username: string; password: string },
  { rejectValue: AuthError }
>('auth/loginAsync', async ({ username, password }, { rejectWithValue }) => {
  try {
    const response = await loginApi(username, password);

    if (!response?.success) {
      // Backend fail envelope: { success: false, message, errorCode }
      return rejectWithValue({
        message: response?.message || 'Login failed',
        errorCode: response?.errorCode || 'BAD_REQUEST',
      });
    }

    const token = response?.data?.token ?? null;
    if (token) {
      await AsyncStorage.setItem('authToken', token);
    }

    return {
      user: response?.data?.user || response?.user || null,
      permissions: response?.data?.permissions || response?.permissions || [],
      token,
    };
  } catch (error: any) {
    const apiError = error as ApiResponse<null>;
    const message = apiError?.message || error?.message || 'Login failed';
    const errorCode = apiError?.errorCode || 'BAD_REQUEST';
    return rejectWithValue({ message, errorCode });
  }
});

// Async thunk: logout, always clear token locally
export const logoutAsync = createAsyncThunk<
  boolean,
  void,
  { rejectValue: AuthError }
>('auth/logoutAsync', async (_: void, { rejectWithValue }) => {
  try {
    const response = await logoutApi();
    await AsyncStorage.removeItem('authToken');

    if (response?.success === false) {
      return rejectWithValue({
        message: response?.message || 'Logout failed',
        errorCode: response?.errorCode || 'BAD_REQUEST',
      });
    }

    return true;
  } catch (error: any) {
    await AsyncStorage.removeItem('authToken');
    const apiError = error as ApiResponse<null>;
    const message = apiError?.message || error?.message || 'Logout failed';
    const errorCode = apiError?.errorCode || 'BAD_REQUEST';
    return rejectWithValue({ message, errorCode });
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
      state.errorCode = null;
    },
    loginSuccess: (state, action: PayloadAction<LoginResult>) => {
      const { user = null, permissions = [] } = action.payload || {};
      state.isAuth = true;
      state.jobId = user?.job_id ?? user?.id ?? null;
      state.email = user?.email ?? null;
      state.roleAr = user?.role_ar ?? null;
      state.roleEn = user?.role_en ?? null;
      state.departmentAr = user?.department_ar ?? null;
      state.departmentEn = user?.department_en ?? null;
      state.permissions = permissions || [];
      state.user = user;
      state.loading = false;
      state.error = null;
      state.errorCode = null;
    },
    loginFailure: (state, action: PayloadAction<string | null>) => {
      state.loading = false;
      state.error = action.payload || null;
      state.errorCode = null;
      state.isAuth = false;
    },
    logout: (state) => {
      state.isAuth = false;
      state.jobId = null;
      state.email = null;
      state.roleAr = null;
      state.roleEn = null;
      state.departmentAr = null;
      state.departmentEn = null;
      state.permissions = [];
      state.user = null;
      state.loading = false;
      state.error = null;
      state.errorCode = null;
    },
    clearError: (state) => {
      state.error = null;
      state.errorCode = null;
    },
    restoreAuth: (
      state,
      action: PayloadAction<{ user: any; permissions?: string[] } | undefined>
    ) => {
      const { user, permissions = [] } = action.payload || {};
      if (user) {
        state.isAuth = true;
        state.jobId = user?.id ?? user?.job_id ?? null;
        state.email = user?.email ?? null;
        state.roleAr = user?.role_ar ?? null;
        state.roleEn = user?.role_en ?? null;
        state.departmentAr = user?.department_ar ?? null;
        state.departmentEn = user?.department_en ?? null;
        state.permissions = permissions || [];
        state.user = user;
        state.loading = false;
        state.error = null;
        state.errorCode = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.errorCode = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        const { user = null, permissions = [] } = action.payload || {};
        state.isAuth = true;
        state.jobId = user?.job_id ?? user?.id ?? null;
        state.email = user?.email ?? null;
        state.roleAr = user?.role_ar ?? null;
        state.roleEn = user?.role_en ?? null;
        state.departmentAr = user?.department_ar ?? null;
        state.departmentEn = user?.department_en ?? null;
        state.permissions = permissions || [];
        state.user = user;
        state.loading = false;
        state.error = null;
        state.errorCode = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        const payload = action.payload || {};
        state.loading = false;
        state.error =
          (payload as AuthError)?.message ||
          action.error?.message ||
          'Login failed';
        state.errorCode =
          (payload as AuthError)?.errorCode || 'BAD_REQUEST';
        state.isAuth = false;
        state.user = null;
        state.permissions = [];
      })
      .addCase(logoutAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutAsync.fulfilled, (state) => {
        state.isAuth = false;
        state.jobId = null;
        state.email = null;
        state.roleAr = null;
        state.roleEn = null;
        state.departmentAr = null;
        state.departmentEn = null;
        state.permissions = [];
        state.user = null;
        state.loading = false;
        state.error = null;
        state.errorCode = null;
      })
      .addCase(logoutAsync.rejected, (state, action) => {
        state.isAuth = false;
        state.jobId = null;
        state.email = null;
        state.roleAr = null;
        state.roleEn = null;
        state.departmentAr = null;
        state.departmentEn = null;
        state.permissions = [];
        state.user = null;
        state.loading = false;
        const payload = action.payload || {};
        state.error =
          (payload as AuthError)?.message ||
          action.error?.message ||
          'Logout failed';
        state.errorCode =
          (payload as AuthError)?.errorCode || 'BAD_REQUEST';
      });
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  clearError,
  restoreAuth,
} = authSlice.actions;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectIsAuth = (state: { auth: AuthState }) => state.auth.isAuth;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectPermissions = (state: { auth: AuthState }) =>
  state.auth.permissions;
export const selectAuthLoading = (state: { auth: AuthState }) =>
  state.auth.loading;
export const selectAuthError = (state: { auth: AuthState }) =>
  state.auth.error;

export default authSlice.reducer;
