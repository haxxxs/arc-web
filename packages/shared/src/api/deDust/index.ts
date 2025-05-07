import axios from "axios";

// export const DEDUST_API_FQDN = "https://api.dedust.io/v2";
export const DEDUST_API_FQDN =
  (import.meta as any).env["VITE_DEDUST_API_FQDN"] || "https://dev.architecton.site//api/v2/wallet/assets/dedust";

const dedustAxiosInstance = axios.create({
  baseURL: `${DEDUST_API_FQDN}/api/v2/wallet/assets/dedust`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default dedustAxiosInstance;
