import axios from "axios";

// export const DEDUST_API_URL = "https://api.dedust.io/v2";
export const DEDUST_API_URL =
  (import.meta as any).env["VITE_DEDUST_API_URL"] ||
  "https://dev.architecton.site/api/v2/wallet/assets/dedust";

const dedustAxiosInstance = axios.create({
  baseURL: `${DEDUST_API_URL}`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default dedustAxiosInstance;
