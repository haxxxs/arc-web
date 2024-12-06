import { useQuery } from "@tanstack/react-query";

import { useTonWallet } from "@arc/sdk";

import axiosInstance from "../architecton";
import { type CoinMetaDTO } from "../architecton/useWalletsInfo";

type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };
export type XOR<T, U> = T | U extends object ? (Without<T, U> & U) | (Without<U, T> & T) : T | U;

export interface NFTMetaDTO {
  address: string;
  verified: boolean;
  name: string;
  description: string;
  image: string;
  trust: string;
}

export interface NFTDTO {
  type: string;
  meta?: XOR<CoinMetaDTO, NFTMetaDTO>;
}

export const useNFTs = () => {
  const wallet = useTonWallet();

  return useQuery<{ nfts: NFTDTO[] } | undefined>({
    queryKey: ["market-nfts"],
    queryFn: async () => {
      const response = await axiosInstance.get<{ nfts: NFTDTO[] }>(`/accounts/${wallet?.address}/nfts`, {
        params: { limit: 100, offset: 0 },
      });
      return response.data;
    },

    staleTime: Infinity,
  });
};
