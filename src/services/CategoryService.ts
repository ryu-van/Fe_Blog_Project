import { BASE_URL } from "../utils/api";
import { axiosInstance } from "../utils/axiosInstance";

const CATEGORY_URL = `${BASE_URL}/categories`;

export const getCategories = async () => {
    const response = await axiosInstance.get(CATEGORY_URL);
    return response.data.data;
};

export const getCategoryPage = async (params: Record<string, string | number>, signal?: AbortSignal) => {
    const response = await axiosInstance.get(`${CATEGORY_URL}/filter`, { params, signal });
    return response.data.data;
};

export const disableCategory = async (idCategory: number) => {
    const response = await axiosInstance.put(`${CATEGORY_URL}/disable/${idCategory}`);
    return response.data;
};

export const activeCategory = async (idCategory: number) => {
    const response = await axiosInstance.put(`${CATEGORY_URL}/active/${idCategory}`);
    return response.data;
};

export const createCategory = async (formData: FormData) => {
    const response = await axiosInstance.post(`${CATEGORY_URL}/create`, formData);
    return response.data;
};
export const updateCategory = async (idCategory: number, formData: FormData) => {
    const response = await axiosInstance.put(`${CATEGORY_URL}/update/${idCategory}`, formData);
    return response.data;
};