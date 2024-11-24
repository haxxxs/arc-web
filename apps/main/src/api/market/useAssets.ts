import { useQuery } from "@tanstack/react-query";

import marketAxiosInstance from ".";
import { type CoinDTO } from "../architecton/useWalletsInfo";

interface AssetsDTO {
  assets: CoinDTO[];
  nft: string[];
}

export const useAssets = () =>
  useQuery<AssetsDTO | undefined>({
    queryKey: ["market-assets"],
    queryFn: async () => {
      const response = await marketAxiosInstance.get<AssetsDTO>(`/assets`);
      return response.data;
    },

    staleTime: Infinity,
  });
