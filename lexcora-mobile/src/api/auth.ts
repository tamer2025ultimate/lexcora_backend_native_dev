import api, { ApiResponse } from './nativeAxios';

type LoginResponse = {
  token?: string;
  user?: any;
  permissions?: string[];
};

export const login = async (
  email: string,
  password: string
): Promise<ApiResponse<LoginResponse>> => {
  // Backend expects the "username" field; email is used as the username value.
  const response = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
    username: email,
    password,
  });
  return response.data;
};

export const logout = async (): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>('/auth/logout');
  return response.data;
};
