import api, { ApiResponse } from './nativeAxios';

export type AppNotification = {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  related_id?: number;
  related_type?: string;
};

export const fetchNotifications = async (params: {
  page?: number;
  limit?: number;
  type?: string;
}): Promise<ApiResponse<{ notifications: AppNotification[]; unread_count: number }>> => {
  const response = await api.get<ApiResponse<{ notifications: AppNotification[]; unread_count: number }>>(
    '/app-notifications',
    { params }
  );
  return response.data;
};

export const markNotificationAsRead = async (id: number): Promise<ApiResponse<null>> => {
  const response = await api.put<ApiResponse<null>>(`/app-notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsAsRead = async (): Promise<ApiResponse<null>> => {
  const response = await api.put<ApiResponse<null>>('/app-notifications/read-all');
  return response.data;
};
