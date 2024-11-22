import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

export interface AppDTO {
  id: string;
  title: string;
  subtitle: string;
  isPartner: boolean;
  isVerified: boolean;
  icon: string;
}

export interface TopAppsResponse {
  items: AppDTO[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface UseTopAppsOptions {
  page?: number;
  size?: number;
}

export const useTopApps = ({ page, size }: UseTopAppsOptions = {}) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<TopAppsResponse>({
    queryKey: ["catalog/top-apps", page, size],
    queryFn: async () => {
      const response = await catalogAxiosInstance.get<TopAppsResponse>("/apps/top", {
        params: { page, size },
      });
      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken,
  });
};
