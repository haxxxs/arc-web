import axios from "axios";

// export const DEDUST_API_FQDN = "https://api.dedust.io";
export const DEDUST_API_FQDN = "https://dev.architecton.site";

const dedustAxiosInstance = axios.create({
  baseURL: `${DEDUST_API_FQDN}/api/v2/wallet/assets/dedust`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default dedustAxiosInstance;
