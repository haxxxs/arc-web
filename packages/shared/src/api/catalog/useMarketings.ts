import { useQuery } from "@tanstack/react-query";
import { type AxiosError } from "axios";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

export interface MarketingItemDTO {
  id: string;
  image: string;
  url: string;
  title: string;
}

export interface AppsResponse {
  marketings: MarketingItemDTO[];
}

export const useMarketings = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<AppsResponse, AxiosError, MarketingItemDTO[]>({
    queryKey: ["catalog/apps", "", undefined],
    queryFn: async () => {
      const response = await catalogAxiosInstance.get("/apps", {
        params: { search: "" },
      });

      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken,
    select: (data) => data.marketings,
  });
};
