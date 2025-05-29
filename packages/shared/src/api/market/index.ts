import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

// export const ARCHITECTON_P2P_API_FQDN = "https://p2p-api-prod.architecton.site";
// export const ARCHITECTON_P2P_API_FQDN = "https://p2p-api-dev.architecton.site";
// export const ARCHITECTON_P2P_API_FQDN =
//   "https://p2p-api-stage.architecton.site";

export const ARCHITECTON_P2P_API_URL =
  (import.meta as any).env["VITE_ARCHITECTON_P2P_API_URL"] ||
  "https://p2p-api-prod.architecton.site";

const marketAxiosInstance = axios.create({
  baseURL: `${ARCHITECTON_P2P_API_URL}/v1`,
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
  (error) => Promise.reject(error)
);

export default marketAxiosInstance;
