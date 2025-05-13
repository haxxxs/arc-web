import { useQueries, useQuery } from "@tanstack/react-query";
import { Address } from "@ton/core";

import stonFiAxiosInstance from "@/api/stonFi";
import {
  ARC_JETTON_ADDRESS,
  arcAssetData,
  BNK_JETTON_ADDRESS,
  bnkTokenAssetData,
  NATIVE_TON_ADDRESS,
  SHKIP_JETTON_ADDRESS,
  shkipAssetData,
  TETHER_USDT_ADDRESS,
  tonAssetData,
  usdtAssetData,
} from "@/constants/tokens";
import { isValidAddress } from "@/utils/isValidAddress";

export const AssetKinds = {
  Ton: "ton",
  Wton: "wton",
  Jetton: "jetton",
} as const;

export type AssetKind = keyof typeof AssetKinds;

export interface StonFiAsset {
  balance?: string;
  blacklisted: boolean;
  community: boolean;
  contract_address: string;
  decimals: number;
  default_symbol: boolean;
  deprecated: boolean;
  dex_price_usd?: string;
  dex_usd_price?: string;
  display_name: string;
  image_url: string;
  kind: AssetKind;
  priority: number;
  symbol: string;
  tags: string[];
  taxable: boolean;
  third_party_price_usd?: string;
  third_party_usd_price?: string;
  wallet_address?: string;
}

export interface GetStonFiAssetResponse {
  asset: StonFiAsset;
}

const fetchAssetDetails = async (assetAddress: string) => {
  const response = await stonFiAxiosInstance.get<
    GetStonFiAssetResponse | string
  >(`/assets/${assetAddress}`);

  // Check if response contains error message about not finding the asset
  if (
    typeof response.data === "string" &&
    response.data.includes("could not find asset")
  ) {
    throw new Error(response.data);
  }

  return response.data as GetStonFiAssetResponse;
};

const ASSET_MOCKS: Record<string, GetStonFiAssetResponse> = {
  [BNK_JETTON_ADDRESS]: bnkTokenAssetData,
  [NATIVE_TON_ADDRESS]: tonAssetData,
  [ARC_JETTON_ADDRESS]: arcAssetData,
  [TETHER_USDT_ADDRESS]: usdtAssetData,
  [SHKIP_JETTON_ADDRESS]: shkipAssetData,
};

const formatAssetAddress = (assetAddress: string) => {
  if (!isValidAddress(assetAddress)) return assetAddress;

  return Address.parse(assetAddress).toString({
    bounceable: true,
    testOnly: false,
    urlSafe: true,
  });
};

const getAssetDetailsWithFallback = async (assetAddress: string) => {
  try {
    const formattedAddress = formatAssetAddress(assetAddress);
    // If we have mock data, return it instead of making API call
    if (ASSET_MOCKS[formattedAddress]) {
      return ASSET_MOCKS[formattedAddress];
    }
    return await fetchAssetDetails(assetAddress);
  } catch (error: unknown) {
    if (!isValidAddress(assetAddress)) throw error;

    const formattedAssetAddress = formatAssetAddress(assetAddress);

    // Check if error message indicates asset not found
    if (
      error instanceof Error &&
      error.message.includes("could not find asset") &&
      ASSET_MOCKS[formattedAssetAddress]
    ) {
      return ASSET_MOCKS[formattedAssetAddress];
    }
    // If no mock data available or different error, throw the original error
    throw error;
  }
};

export const useAssetDetails = (assetAddress: string) =>
  useQuery({
    queryKey: ["assetDetails", assetAddress],
    queryFn: () => getAssetDetailsWithFallback(assetAddress),
    enabled: !!assetAddress,
    staleTime: 120000,
    gcTime: 300000,
    retry: 1,
  });

// try error, try suspensequeries
export const useMultiAssetDetails = (assetsAddresses: string[]) =>
  useQueries({
    queries: assetsAddresses.map((address) => ({
      queryKey: ["assetDetails", address],
      queryFn: () => getAssetDetailsWithFallback(address),
      staleTime: Infinity,
      placeholderData: ASSET_MOCKS[formatAssetAddress(address)],
    })),
  });

export const useCombinedMultiAssetDetails = (assetsAddresses: string[]) =>
  useQueries({
    queries: assetsAddresses.map((address) => ({
      queryKey: ["assetDetails", address],
      queryFn: () => getAssetDetailsWithFallback(address),
      staleTime: Infinity,
      placeholderData: ASSET_MOCKS[formatAssetAddress(address)],
    })),
    combine: (results) => ({
      data: results.map((result) => result.data),
      isLoading: results.some((result) => result.isLoading),
    }),
  });
