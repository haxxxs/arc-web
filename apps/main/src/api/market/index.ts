import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

export const ARCHITECTON_P2P_API_FQDN = import.meta.env.VITE_P2P_BE_URL;

const axiosInstance = axios.create({
  baseURL: `${ARCHITECTON_P2P_API_FQDN}/v1`,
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
  (error) => Promise.reject(error),
);

export default axiosInstance;
