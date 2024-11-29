/* eslint-disable import/order */

import type { MarketOrderDTO, MarketOrdersDTO } from "./useMyOrders";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTonWallet } from "@arc/sdk";

import { authTokenAtom } from "@/atoms/user";
import { ORDERS_LIST_PAGE_SIZE } from "@/constants/market";
import { isNativeAddress } from "@/utils/isNativeAddress";

import marketAxiosInstance from ".";

export const useInfinityOrders = ({
  orderType = undefined,
  fromAsset = null,
  toAsset = null,
  fromAmount = "",
}: {
  orderType?: string;
  fromAsset?: string | null;
  toAsset?: string | null;
  fromAmount?: string;
}) => {
  const authToken = useAtomValue(authTokenAtom);
  const wallet = useTonWallet();

  return useInfiniteQuery<MarketOrdersDTO | undefined>({
    queryKey: ["orders-list", authToken, orderType, fromAsset, toAsset, fromAmount],
    queryFn: async ({ pageParam }) => {
      if (!authToken || !wallet) {
        return;
      }
      if (!wallet) {
        throw new Error("no wallet connected");
      }

      const response = await marketAxiosInstance.get<MarketOrdersDTO>("/orders/all", {
        params: {
          order_type: orderType,
          from_asset: isNativeAddress(fromAsset) ? "ton" : fromAsset,
          to_asset: isNativeAddress(toAsset) ? "ton" : toAsset,
          from_amount: Number(fromAmount) ? fromAmount : undefined,
          page: pageParam,
          size: ORDERS_LIST_PAGE_SIZE,
        },
      });

      let transformedOrders: MarketOrderDTO[] = [];

      if (orderType === "sell") {
        response.data.items.reduce((acc, currentOrder: MarketOrderDTO) => {
          acc.push({
            ...currentOrder,
            fromAsset: currentOrder.toAsset,
            toAsset: currentOrder.fromAsset,
            fromValue: currentOrder.toValue,
            toValue: currentOrder.fromValue,
          });
          return acc;
        }, transformedOrders);
      } else {
        transformedOrders = response.data.items;
      }
      return { ...response.data, items: transformedOrders };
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
