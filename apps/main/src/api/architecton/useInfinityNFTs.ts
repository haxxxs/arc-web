/* eslint-disable import/order */

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTonWallet } from "@arc/sdk";

import { authTokenAtom } from "@/atoms/user";
import { NFTS_LIST_PAGE_SIZE } from "@/constants/market";

import axiosInstance from ".";
import { type NFTDTO } from "../market/useNFTs";

export const useInfinityNFTs = () => {
  const wallet = useTonWallet();
  const authToken = useAtomValue(authTokenAtom);

  return useInfiniteQuery<{ nfts: NFTDTO[]; page: number; pages: number } | undefined>({
    queryKey: ["wallet-nfts", authToken],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }
      const response = await axiosInstance.get<{ nfts: NFTDTO[]; page: number; pages: number }>(
        `/accounts/${wallet?.address}/nfts`,
        {
          params: { limit: NFTS_LIST_PAGE_SIZE, offset: 0, page: pageParam },
        },
      );

      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (!lastPage) {
        return;
      }

      const { page, pages } = lastPage;

      const nextPage = page + 1;
      if (nextPage <= pages) {
        return nextPage;
      }

      return undefined;
    },
  });
};
