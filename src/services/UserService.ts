import { BASE_URL } from '../utils/api';
import { axiosInstance } from '../utils/axiosInstance';
export const getUsers = async (params: Record<string, string>, signal?: AbortSignal) => {
  const response = await axiosInstance.get(`${BASE_URL}/users`, { params, signal });
  return response.data;
};

export const updateUserStatus = async (codeUser: string, status: boolean) => {
  const response = await axiosInstance.put(`${BASE_URL}/users/status/${codeUser}`, null, { params: { status } });
  return response.data;
};

export const getAllRoles = async () => {
  const response = await axiosInstance.get(`${BASE_URL}/users/roles`);
  return response.data.data; 
};

export const createUser = async (formData: FormData) => {
  const response = await axiosInstance.post(`${BASE_URL}/users/create`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};
export const updateUser = async (userDto: any, codeUser: string) => {
  const response = await axiosInstance.put(`${BASE_URL}/users/${codeUser}`, userDto, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const getUserByCodeUser = async (codeUser : String) =>{
  const response = await axiosInstance.get(`${BASE_URL}/users/${codeUser}`);
  return response.data;
}