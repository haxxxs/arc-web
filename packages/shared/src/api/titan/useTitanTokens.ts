import { useQuery } from "@tanstack/react-query";

import titanAxiosInstance from ".";

export interface TitanToken {
  name: string;
  symbol: string;
  image: string;
  decimals: number;
  priceUsd: string;
  priceTon: string;
}

interface TitanTokensMetadataDTO {
  [address: string]: TitanToken;
}

export const useTitanTokens = () =>
  useQuery<TitanTokensMetadataDTO>({
    queryKey: ["titan-tokens"],
    queryFn: async () => {
      const response = await titanAxiosInstance.get<TitanTokensMetadataDTO>(`/tokensMetadata`);

      return response.data;
    },
  });
