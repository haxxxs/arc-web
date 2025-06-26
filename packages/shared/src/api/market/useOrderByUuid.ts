import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";
import { type MarketOrderDTO } from "./useMyOrders";

export const useOrderByUuid = (uuid: string | null) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<MarketOrderDTO | null>({
    queryKey: ["order-by-uuid", authToken, uuid],
    queryFn: async () => {
      if (!authToken || !uuid) {
        return null;
      }

      try {
        const response = await marketAxiosInstance.get<MarketOrderDTO>(`/order/${uuid}`);
        return response.data;
      } catch (error) {
        console.error("Error fetching order by UUID:", error);
        return null;
      }
    },
    enabled: !!uuid && !!authToken,
    staleTime: 30000,
    gcTime: 60000,
  });
}; 