import { useQuery } from "@tanstack/react-query";

import titanAxiosInstance from ".";

interface TitanTokensMetadata {
  name: string;
  symbol: string;
  decimals: number;
  image: string;
  tags: string[];
  priceUsd: string;
  priceTon: string;
}

export interface TitanTokens extends TitanTokensMetadata {
  address: string;
}

export const useTitanAssetsList = (walletAddress?: string) =>
  useQuery<string[]>({
    queryKey: ["titan-assetsList", walletAddress],
    queryFn: async () => {
      const response = await titanAxiosInstance.get<string[]>(`/tokens`);

      return response.data;
    },
    enabled: !!walletAddress,
  });
