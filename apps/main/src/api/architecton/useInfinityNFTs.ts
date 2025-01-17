/* eslint-disable import/order */

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTonWallet } from "@arc/sdk";

import { authTokenAtom } from "@/atoms/user";
import { NFTS_LIST_PAGE_SIZE } from "@/constants/market";

import axiosInstance from ".";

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

export const useInfinityNFTs = (search: string = "") => {
  const wallet = useTonWallet();
  const authToken = useAtomValue(authTokenAtom);

  return useInfiniteQuery<{ nfts: NFTDTO[]; page: number } | undefined>({
    queryKey: ["wallet-nfts", search, authToken],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }
      const params = search ? { filter_by_name: search } : {};
      const response = await axiosInstance.get<{ nfts: NFTDTO[]; page: number }>(`/accounts/${wallet?.address}/nfts`, {
        params: { ...params, limit: NFTS_LIST_PAGE_SIZE, page: pageParam },
      });

      return response.data;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (!lastPage) {
        return;
      }

      const { page } = lastPage;

      return page !== null && page >= 0 ? page + 1 : undefined;
    },
  });
};

export const useAllNFTs = () => {
  const wallet = useTonWallet();
  const authToken = useAtomValue(authTokenAtom);

  return useQuery({
    queryKey: ["all-nfts", authToken],
    queryFn: async () => {
      const nftsAccumulator: NFTDTO[] = [];

      const fetchPage = async (page: number) => {
        const response = await axiosInstance.get(`/accounts/${wallet?.address}/nfts`, {
          params: {
            limit: NFTS_LIST_PAGE_SIZE,
            page,
          },
        });

        nftsAccumulator.push(...response.data.nfts);

        if (response.data.nfts.length === NFTS_LIST_PAGE_SIZE) {
          await fetchPage(page + 1);
        }
      };

      await fetchPage(0);

      return nftsAccumulator;
    },
  });
};
