/* eslint-disable import/order */

import type { MarketOrderDTO, MarketOrdersDTO } from "./useMyOrders";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";
import { ORDERS_LIST_PAGE_SIZE } from "@/constants/market";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { isSameAddress } from "@/utils/isSameAddress";
import type { OrderAssetType } from "@/constants/market";

import marketAxiosInstance from ".";

export const useInfinityOrders = ({
  orderType = undefined,
  fromAsset = null,
  toAsset = null,
  fromAmount = "",
  search = "",
  assetsTypes = undefined,
}: {
  orderType?: string;
  fromAsset?: string | null;
  toAsset?: string | null;
  fromAmount?: string;
  search?: string;
  assetsTypes?: OrderAssetType[];
}) => {
  const authToken = useAtomValue(authTokenAtom);

  return useInfiniteQuery<MarketOrdersDTO | undefined>({
    queryKey: ["orders-list", authToken, orderType, fromAsset, toAsset, fromAmount, search, assetsTypes],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }

      const response = await marketAxiosInstance.get<MarketOrdersDTO>("/orders/all", {
        params: {
          order_type: orderType,
          from_asset: isSameAddress(fromAsset, NATIVE_TON_ADDRESS) ? "ton" : fromAsset,
          to_asset: isSameAddress(toAsset, NATIVE_TON_ADDRESS) ? "ton" : toAsset,
          from_amount: Number(fromAmount) ? fromAmount : undefined,
          search_text: search || undefined,
          assets_types: assetsTypes && assetsTypes.length > 0 ? assetsTypes.join(',') : undefined,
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

export const useCombinedInfinityOrders = ({
  fromAsset = null,
  toAsset = null,
  fromAmount = "",
  search = "",
  assetsTypes = undefined,
}: {
  fromAsset?: string | null;
  toAsset?: string | null;
  fromAmount?: string;
  search?: string;
  assetsTypes?: OrderAssetType[];
}) => {
  const authToken = useAtomValue(authTokenAtom);

  return useInfiniteQuery<MarketOrdersDTO | undefined>({
    queryKey: ["combined-orders-list", authToken, fromAsset, toAsset, fromAmount, search, assetsTypes],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }

      const [buyResponse, sellResponse] = await Promise.all([
        marketAxiosInstance.get<MarketOrdersDTO>("/orders/all", {
          params: {
            order_type: "buy",
            from_asset: isSameAddress(fromAsset, NATIVE_TON_ADDRESS) ? "ton" : fromAsset,
            to_asset: isSameAddress(toAsset, NATIVE_TON_ADDRESS) ? "ton" : toAsset,
            from_amount: Number(fromAmount) ? fromAmount : undefined,
            search_text: search || undefined,
            assets_types: assetsTypes && assetsTypes.length > 0 ? assetsTypes.join(',') : undefined,
            page: pageParam,
            size: ORDERS_LIST_PAGE_SIZE,
          },
        }),
        marketAxiosInstance.get<MarketOrdersDTO>("/orders/all", {
          params: {
            order_type: "sell",
            from_asset: isSameAddress(fromAsset, NATIVE_TON_ADDRESS) ? "ton" : fromAsset,
            to_asset: isSameAddress(toAsset, NATIVE_TON_ADDRESS) ? "ton" : toAsset,
            from_amount: Number(fromAmount) ? fromAmount : undefined,
            search_text: search || undefined,
            assets_types: assetsTypes && assetsTypes.length > 0 ? assetsTypes.join(',') : undefined,
            page: pageParam,
            size: ORDERS_LIST_PAGE_SIZE,
          },
        }),
      ]);

      const buyOrders: MarketOrderDTO[] = buyResponse.data.items.map((order: MarketOrderDTO) => ({
        ...order,
        originalOrderType: "buy" as const,
      }));

      const sellOrders: MarketOrderDTO[] = sellResponse.data.items.map((order: MarketOrderDTO) => ({
        ...order,
        originalOrderType: "sell" as const,
        fromAsset: order.toAsset,
        toAsset: order.fromAsset,
        fromValue: order.toValue,
        toValue: order.fromValue,
      }));

      const combinedOrders = [...buyOrders, ...sellOrders];

      combinedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const totalPages = Math.max(buyResponse.data.pages, sellResponse.data.pages);
      const totalItems = buyResponse.data.total + sellResponse.data.total;

      return {
        items: combinedOrders,
        page: pageParam as number,
        pages: totalPages,
        size: ORDERS_LIST_PAGE_SIZE,
        total: totalItems,
      };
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
