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

type TitanTokensDTO = Record<string, TitanTokensMetadata>;

export const useTitanAssetsList = (walletAddress: string | undefined) =>
  useQuery<TitanTokens[]>({
    queryKey: ["titan-assetsList", walletAddress],
    queryFn: async () => {
      const response = await titanAxiosInstance.get<TitanTokensDTO>(`/tokensMetadata`);

      const data = { ...response.data };
      const tokens: TitanTokens[] = [];
      Object.keys(data).forEach((address: string) => {
        if (data[address]) tokens.push({ ...data[address], address });
      });
      return tokens;
    },
    enabled: !!walletAddress,
  });
