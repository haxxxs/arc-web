import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

const marketAxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_P2P_BE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

marketAxiosInstance.interceptors.request.use(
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

export default marketAxiosInstance;
