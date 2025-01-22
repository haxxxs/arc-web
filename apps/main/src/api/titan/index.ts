import axios from "axios";

export const TITAN_API_FQDN = "https://api.titan.tg";
export const COMMISSION_ADDRESS = "UQDwdIQ_Hx0A7ZkGz5L3OfDseIX-E9OgnOOkCyaQYKqi29RN";

const titanAxiosInstance = axios.create({
  baseURL: `${TITAN_API_FQDN}/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default titanAxiosInstance;
