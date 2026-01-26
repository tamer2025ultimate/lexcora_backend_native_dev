import api, { ApiResponse } from './nativeAxios';

export type ClientRequest = {
  id: number;
  client_id: number;
  client_name?: string;
  request_type: string;
  details: string;
  status: string;
  created_at: string;
};

export const fetchClientRequests = async (): Promise<ApiResponse<ClientRequest[]>> => {
  const response = await api.get<ApiResponse<ClientRequest[]>>('/client-requests');
  return response.data;
};

export const updateClientRequestStatus = async (
  id: number, 
  status: string
): Promise<ApiResponse<any>> => {
  const response = await api.put<ApiResponse<any>>(`/client-requests/${id}`, { status });
  return response.data;
};

export const createClientRequest = async (
  data: Partial<ClientRequest>
): Promise<ApiResponse<ClientRequest>> => {
  const response = await api.post<ApiResponse<ClientRequest>>('/client-requests', data);
  return response.data;
};
