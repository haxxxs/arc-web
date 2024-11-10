import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

export const ARCHITECTON_API_FQDN = "https://tournaments.architecton.site/";

const tournamentsAxiosInstance = axios.create({
  baseURL: `${ARCHITECTON_API_FQDN}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

tournamentsAxiosInstance.interceptors.request.use(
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

export default tournamentsAxiosInstance;
