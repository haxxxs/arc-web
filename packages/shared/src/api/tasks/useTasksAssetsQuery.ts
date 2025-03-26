import type { AxiosError } from "axios";

import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { NATIVE_TON_ADDRESS } from "../../constants/tokens";
import tasksAxiosInstance from "./index";

export interface TaskAsset {
  currency: string;
  type: string;
  addressBase64: string;
  decimals: string;
  network: string;
}

export const useTaskAssetsQuery = () => {
  const query = useQuery<TaskAsset[], AxiosError>({
    queryKey: ["task-asset"],
    queryFn: async () => {
      const { data } = await tasksAxiosInstance.get<TaskAsset[]>("/assets");

      return data.map((asset) => ({
        ...asset,
        addressBase64: asset.type === "ton" ? NATIVE_TON_ADDRESS : asset.addressBase64,
      }));
    },
  });

  const assetAddresses = useMemo(
    () => query.data?.map((asset) => (asset.type === "ton" ? NATIVE_TON_ADDRESS : asset.addressBase64)) || [],
    [query.data],
  );

  return {
    ...query,
    assetAddresses,
  };
};
