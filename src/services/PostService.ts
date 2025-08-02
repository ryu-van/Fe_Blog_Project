import { BASE_URL } from "../utils/api";
import { axiosInstance } from "../utils/axiosInstance";
export const getPosts = async (params: Record<string, string>, signal?: AbortSignal) => {
    const response = await axiosInstance.get(`${BASE_URL}/posts`, { params, signal });
    return response;
};
export const deletePost = async (idPost: number) => {
    const response = await axiosInstance.delete(`${BASE_URL}/posts/delete/${idPost}`);
    return response;
}
export const getPostById = async (idPost: number) => {
    const response = await axiosInstance.get(`${BASE_URL}/posts/${idPost}`);
    return response.data;
}
export const updatePostById = async (idPost: number, postDto: any) => {
    const response = await axiosInstance.put(`${BASE_URL}/posts/${idPost}`, postDto)
    return response;
}
export const updateStatusPostById = async (idPost: number, status: string) => {
    return axiosInstance.put(`${BASE_URL}/posts/status/${idPost}`, null, {
        params: { status },
    });
};

export const approvePostById = async (idPost: number) => {
    const response = await axiosInstance.get(`${BASE_URL}/posts/approve/${idPost}`);
    return response;
}
export const handleLikePost = async (idPost: number, idUser: number, like: boolean) => {
    const response = await axiosInstance.post(
        `${BASE_URL}/posts/like/${idPost}`,
        { idUser, like },
        {
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );
    return response;
}
export const handleVisiblityPost = async (idPost: number, visibility: boolean) => {
    const response = await axiosInstance.post(`${BASE_URL}/posts/visibility/${idPost}`, visibility, {
        headers: {
            'Content-Type': 'application/json'
        }
    });
    return response;

}
export const createPost = async (postDto: any) => {
    const response = await axiosInstance.post(`${BASE_URL}/posts/create`, postDto, );
    return response;
}