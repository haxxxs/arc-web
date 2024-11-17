import { useInfiniteQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { ordersQueryParamsAtom } from "@/atoms/market";
import { authTokenAtom } from "@/atoms/user";
import { ORDERS_LIST_PAGE_SIZE } from "@/constants/market";

import marketAxiosInstance from ".";
import { MarketOrderDTO } from "./useMyOrders";

interface OrdersAllDTO {
  items: MarketOrderDTO[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export const useInfinityOrders = (orderType: string = "buy") => {
  const authToken = useAtomValue(authTokenAtom);
  const queryParams = useAtomValue(ordersQueryParamsAtom);

  return useInfiniteQuery<OrdersAllDTO | undefined>({
    queryKey: ["orders-list", authToken, orderType],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.get<OrdersAllDTO>("/orders/all", {
        params: {
          from_asset: queryParams.fromAsset?.type === "ton" ? "ton" : queryParams.fromAsset?.meta?.address,
          to_asset: queryParams.toAsset?.type === "ton" ? "ton" : queryParams.toAsset?.meta?.address,
          from_value: queryParams.fromValue,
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
      return;
    },
  });
};
