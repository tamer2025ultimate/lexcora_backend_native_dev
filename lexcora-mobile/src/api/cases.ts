import api, { ApiResponse } from './nativeAxios';

export type Case = {
  id: number;
  case_number?: string;
  file_number?: string;
  start_date?: string;
  status?: string;
  subject?: string;
  // Add other fields as needed
};

export type CaseDetails = Case & {
  court?: string;
  client?: string;
  branch?: string;
  // Add relational data
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const fetchCases = async (params: {
  page?: number;
  limit?: number;
  branchId?: number;
  search?: string;
}): Promise<ApiResponse<Case[]>> => {
  const response = await api.get<ApiResponse<Case[]>>('/cases', {
    params,
  });
  return response.data;
};

export const fetchCaseDetails = async (
  id: string | number
): Promise<ApiResponse<CaseDetails>> => {
  const response = await api.get<ApiResponse<CaseDetails>>(
    `/cases/all-details/${id}`
  );
  return response.data;
};

export const fetchCaseSessions = async (
  id: string | number
): Promise<ApiResponse<any[]>> => {
  const response = await api.get<ApiResponse<any[]>>(`/cases/${id}/sessions`);
  return response.data;
};
