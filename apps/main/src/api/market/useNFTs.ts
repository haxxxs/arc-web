import { useQuery } from "@tanstack/react-query";

import { useTonWallet } from "@arc/sdk";

import axiosInstance from "../architecton";

type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };
export type XOR<T, U> = T | U extends object ? (Without<T, U> & U) | (Without<U, T> & T) : T | U;

export interface NFTAttribute {
  traitType: string;
  value: string;
}
export interface NFTCollection {
  name: string;
  description: string;
  attributes: NFTAttribute[];
  url: string;
}

export interface NFTDetail {
  ownerAddress: string;
  ownerUrl: string;
  nftAddress: string;
  nftUrl: string;
}

export interface NFTMetaDTO {
  address: string;
  verified: boolean;
  name: string;
  description: string;
  image: string;
  trust: string;
  collection: NFTCollection;
  details: NFTDetail;
}

export interface NFTDTO {
  type: string;
  meta: NFTMetaDTO;
}

export const useNFTs = () => {
  const wallet = useTonWallet();

  return useQuery<{ nfts: NFTDTO[] } | undefined>({
    queryKey: ["market-nfts", wallet],
    queryFn: async () => {
      const response = await axiosInstance.get<{ nfts: NFTDTO[] }>(`/accounts/${wallet?.address}/nfts`, {
        params: { limit: 100, offset: 0 },
      });
      return response.data;
    },
  });
};
