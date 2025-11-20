import { DIT_Config } from "@/config";
import { BASE_API_URL, getCookie, removeCookie } from "@/factory/DIT";
import { api } from ".";

const handleApiError = (error) => {
    if (error.response?.data?.message === "invalid token") {
        window.location.href = "/";
        removeCookie(DIT_Config.TOKEN_NAME);
    }
    return error.response?.data || error.message || "An error occurred.";
};

export const _patch = async (url = "", data = {}) => {
    try {
        const response = await api.patch(`${BASE_API_URL}${url}`, data);
        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const _post = async (url = "", data = {}) => {
    try {
        const verify = await getCookie(DIT_Config.VERIFY_TOKEN);
        const response = await api.post(`${BASE_API_URL}${url}`, data, {
            headers: {
                token: verify ? verify : "",
            },
        });

        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const _get = async (url = "", data = {}) => {
    try {
        const response = await api.get(`${BASE_API_URL}${url}`, {
            params: data
        });

        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const _put = async (url = "", data = {}) => {
    try {
        const response = await api.put(`${BASE_API_URL}${url}`, data);

        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const _delete = async (url = "", data = {}) => {
    try {
        const response = await api.delete(`${BASE_API_URL}${url}`, {
            params: data
        });

        return response.data;
    } catch (error) {
        return handleApiError(error);
    }
};

export const _downloadPDF = async (url = "", data = {}) => {
    try {
        const response = await api.get(`${BASE_API_URL}${url}`, {
            params: data,
            responseType: "blob",
        });

        return response;
    } catch (error) {
        return handleApiError(error);
    }
};