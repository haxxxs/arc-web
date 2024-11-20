import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";
import { type CoinDTO } from "../architecton/useWalletsInfo";

interface AssetsDTO {
  assets: CoinDTO[];
  nft: any[];
}

export const useAssets = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<AssetsDTO | undefined>({
    queryKey: ["p2pAssets", authToken],
    queryFn: async () => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.get<AssetsDTO>(`/assets`);
      return response.data;
    },
    enabled: !!authToken,
    staleTime: 0,
    refetchInterval: 30 * 1000,
  });
};
