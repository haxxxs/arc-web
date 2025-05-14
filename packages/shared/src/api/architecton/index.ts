import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

export const ARCHITECTON_API_URL =
  (import.meta as any).env["VITE_ARCHITECTON_API_URL"] ||
  "https://dev.architecton.site"; // починить прод, поменять на прод

const axiosInstance = axios.create({
  baseURL: `${ARCHITECTON_API_URL}/api/v2/wallet`,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const newConfig = { ...config };
    const store = getDefaultStore();
    const authToken = store.get(authTokenAtom);

    if (authToken) {
      newConfig.headers.Authorization = `Bearer ${authToken}`;
    }

    return newConfig;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;

// cache remover
