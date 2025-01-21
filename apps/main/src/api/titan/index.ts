import axios from "axios";

export const TITAN_API_FQDN = "https://api.titan.tg";

const titanAxiosInstance = axios.create({
  baseURL: `${TITAN_API_FQDN}/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default titanAxiosInstance;
