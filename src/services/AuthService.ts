// src/api/authApi.js
import { axiosInstance } from "../utils/axiosInstance";


// 1. Đăng ký tài khoản
export const registerUser = async (formData: FormData) => {
    const res = await axiosInstance.post("/register", formData);
    return res.data;
};

// 2. Đăng nhập
export const loginUser = async (loginDto:any) => {
    const res = await axiosInstance.post("/login", loginDto);
    return res.data;
};

// 3. Xác thực OTP
export const verifyAccount = async (email: string, otp: string) => {
    const res = await axiosInstance.post(
        `/verify?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`
    );
    return res.data;
};


// 4. Đăng xuất (yêu cầu truyền accessToken vào header)
export const logoutUser = async (accessToken) => {
    const res = await axiosInstance.post(
        "/logout",
        {},
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );
    return res.data;
};

// 5. Làm mới token (refresh token)
export const refreshToken = async (refreshToken: string) => {
    const res = await axiosInstance.post("/refresh-token", { token: refreshToken });
    return res.data;
};

// 6. Upload avatar (truyền file và accessToken)
export const uploadAvatar = async (userId, file, accessToken) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await axiosInstance.put(`/uploadAvatar/${userId}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${accessToken}`,
        },
    });
    return res.data;
};

// 7. Lấy temp OAuth2 data
export const getOAuth2TempData = async (tokenId) => {
    const res = await axiosInstance.get(`/temp-data?tokenId=${tokenId}`);
    return res.data;
};

export const resendVerificationEmail = async (email: string) => {
    const res = await axiosInstance.post("/resend-verification", { email });
    return res.data;
}
export const getInfoUser = async () => {
  const res = await axiosInstance.get("/me");
  return res.data.data;
}
