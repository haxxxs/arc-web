import { useQuery } from "@tanstack/react-query";

import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

import marketAxiosInstance from ".";
import { type CoinDTO } from "../architecton/useWalletsInfo";

interface AssetsDTO {
  assets: CoinDTO[];
  page: number;
  pages: number;
  size: number;
  total: number;
}

export const useAssets = () =>
  useQuery<AssetsDTO | undefined>({
    queryKey: ["market-assets"],
    queryFn: async () => {
      const response = await marketAxiosInstance.get<AssetsDTO>(`/assets`, { params: { size: 100 } });
      const mappedData = response.data.assets.map((asset) =>
        asset.type === "ton" ? ({ ...asset, meta: { ...asset.meta, address: NATIVE_TON_ADDRESS } } as CoinDTO) : asset,
      );

      return { ...response.data, assets: mappedData };
    },

    staleTime: Infinity,
  });
