import { DIT_Config } from "@/config";
import {
  BASE_API_URL,
  getCookie,
  removeCookie,
  setCookie,
} from "@/factory/DIT";
import axios, { InternalAxiosRequestConfig } from "axios";
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

export const api = axios.create({
  baseURL: BASE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const customerOrgId = getCookie(DIT_Config.CUSTOMER_ORG_ID);
  const customerTypeId = getCookie(DIT_Config.CUSTOMER_TYPE_ID);
  const outletId = getCookie(DIT_Config.CUSTOMER_OUTLET_ID);

  if (config.headers && typeof (config.headers as any).set === "function") {
    const headers = config.headers as any;
    const authToken = "Bearer " + token;
    token && headers.set(DIT_Config.API_TOKEN, authToken);
    customerOrgId && headers.set(DIT_Config.CUSTOMER_ORG_ID, customerOrgId);
    customerTypeId && headers.set(DIT_Config.CUSTOMER_TYPE_ID, customerTypeId);
    outletId && headers.set(DIT_Config.CUSTOMER_OUTLET_ID, outletId);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isRefreshCall = originalRequest?.url?.includes(
      "get_refresh_token_customer"
    );
    const isUnauthorized = error.response?.status === 401;

    if (isUnauthorized && isRefreshCall) {
      removeCookie(DIT_Config.TOKEN_NAME);
      removeCookie(DIT_Config.REFRESH_TOKEN_NAME);
      if (typeof window !== "undefined") window.location.href = "/";
      return Promise.reject(error);
    }

    if (isUnauthorized && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers["Authorization"] = `${"Bearer " + token}`;
          return axios(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const oldToken = getCookie(DIT_Config.TOKEN_NAME);
        const oldRefreshToken = getCookie(DIT_Config.REFRESH_TOKEN_NAME);
        // const customerOrgId = getCookie(DIT_Config.CUSTOMER_ORG_ID)
        const res = await axios.post(
          `${BASE_API_URL}/api/user/get_refresh_token_customer`,
          {
            "refreshToken": oldRefreshToken || ""
          },
          {
            headers: {
              Authorization: `Bearer ${oldToken}` || "",
              // customerOrgId: customerOrgId
            },
          },
        );

        const newToken = res?.data?.data?.token;
        const newRefreshToken = res?.data?.data?.refreshToken;

        //  Set new tokens in cookies
        setCookie(DIT_Config.TOKEN_NAME, newToken);
        setCookie(DIT_Config.REFRESH_TOKEN_NAME, newRefreshToken);

        processQueue(null, newToken);
        originalRequest.headers["Authorization"] = `${"Bearer " + newToken}`;
        axios.defaults.headers.common["Authorization"] = `${"Bearer " + newToken}`;

        return axios(originalRequest);
      } catch (err) {
        processQueue(err, null);
        removeCookie(DIT_Config.TOKEN_NAME);
        removeCookie(DIT_Config.REFRESH_TOKEN_NAME);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
