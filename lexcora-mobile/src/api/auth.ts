import api, { ApiResponse } from './nativeAxios';

type LoginResponse = {
  token?: string;
  user?: any;
  permissions?: string[];
};

export const login = async ({
  username,
  password,
}: {
  username: string;
  password: string;
}): Promise<ApiResponse<LoginResponse>> => {
  const response = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
    username,
    password,
  });
  return response.data;
};

export const logout = async (): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>('/auth/logout');
  return response.data;
};
