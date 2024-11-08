import axios from "axios";
import { getDefaultStore } from "jotai";

import { authTokenAtom } from "@/atoms/user";

export const ARCHITECTON_API_FQDN = "https://app.architecton.site";

const axiosInstance = axios.create({
  baseURL: `${ARCHITECTON_API_FQDN}/api/v2/wallet`,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const newConfig = { ...config };
    const store = getDefaultStore();
    const authToken =
      "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiIzOWFiYjE1YjFmNTA0OTUwYTQxY2M1NDVkZmViMTgyNyIsImFkZHJlc3MiOiJFUURndjJNWk1kRlVVaENleGEyY0NoR3BxdkN1aFJFYXdMRENfNkJ5ZnlJNV96Z1IiLCJuZXQiOiJ0ZXN0bmV0IiwibmFtZSI6IndlYmRldnZhcmRhbiIsImxhbmciOiJlbiIsInN1YiI6IjY1MjA4OTkxMSIsImV4cCI6MTczMzc0MjA2MywiaWF0IjoxNzMxMDYzNjYzfQ.iYp1R_nWEln-WLktW5j2Xnd2sj4iGPmG6Zb_pYRQ8kpMxAeWVyLGIE35lQxO8-qEdHciL2Yn9JIDoSvZKVgxLba0ZlMe_ukmIpjElKjZTcwpd3AYHRJWouVPD-STFo9scrbVmOYYxMK7FHOYw1BNhI1BN2Fdyqap53LmPesE6H51EtJcYgZoRBuSfiTpIhuyGDQ0JkpKc7B78T8SiA_8OLYfl711X9UHP5jOZFyYNdQwePCbO0xcNCYdGbjgeWQoINQIGX4Ullg9KABxKZVIfJLeOq8enEKFNsRzgMSP-3uzqVZPBjkrZugQX7NmHWtHca63zcbVo_FjjE11OZd4pw"; //store.get(authTokenAtom);

    if (authToken) {
      newConfig.headers.Authorization = `Bearer ${authToken}`;
    }

    return newConfig;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;
