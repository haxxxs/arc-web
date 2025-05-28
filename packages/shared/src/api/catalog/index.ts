import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

// export const CATALOG_API_FQDN = "https://catalog.architecton.site";
export const CATALOG_API_FQDN = "https://dev-catalog.architecton.site";

export const CATALOG_API_URL =
  (import.meta as any).env["VITE_CATALOG_API_URL"] ||
  "https://dev-catalog.architecton.site";

const catalogAxiosInstance = axios.create({
  baseURL: `${CATALOG_API_URL}/api/v2/catalog`,
  headers: {
    "Content-Type": "application/json",
  },
});

catalogAxiosInstance.interceptors.request.use(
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

export default catalogAxiosInstance;
