import type { MarketOrderDTO } from "@arc/ui/features/market/types";

import { useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { type NFTMetaDTO } from "@arc/shared/api/architecton/useInfinityNFTs";
import { useAssets } from "@arc/shared/api/market/useAssets";
import { useInfinityOrders } from "@arc/shared/api/market/useInfinityOrders";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";

import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { AppRoute } from "@/constants/routes";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";

export const OrdersList = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { formatTokenValue } = useFormatter();
  const { data: marketSupportedAssets } = useAssets();

  const [mode] = useQueryState("mode", {
    defaultValue: "sell",
  });

  const [fromAsset, setFromAsset] = useQueryState<string | null>("fromAsset", {
    defaultValue: null,
    parse: (value) => value || null,
  });

  const [toAsset, setToAsset] = useQueryState<string | null>("toAsset", {
    defaultValue: null,
    parse: (value) => value || null,
  });

  const [fromAmount, setfromAmount] = useQueryState("fromAmount", {
    defaultValue: "",
    throttleMs: 340,
  });

  const [searchValue, setSearchValue] = useQueryState("search", {
    defaultValue: "",
    throttleMs: 340,
  });

  const [assetTypeFilter, setAssetTypeFilter] = useQueryState<string>("assetType", {
    defaultValue: "all",
    parse: (value) => value || "all",
  });

  const debouncedSearchValue = useDebounce(searchValue, 1000);

  const isNFTMeta = (meta: unknown): meta is NFTMetaDTO =>
    typeof meta === "object" &&
    meta !== null &&
    "collection" in meta &&
    typeof (meta as NFTMetaDTO).collection?.name === "string";

  const getCollectionName = (order: MarketOrderDTO): string => {
    if (order.fromAsset.type === "nft" && isNFTMeta(order.fromAsset.meta) && order.fromAsset.meta.collection?.name) {
      return order.fromAsset.meta.collection.name;
    }

    if (order.toAsset.type === "nft" && isNFTMeta(order.toAsset.meta) && order.toAsset.meta.collection?.name) {
      return order.toAsset.meta.collection.name;
    }

    return "";
  };

  const {
    data: orders,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinityOrders({
    orderType: "sell",
    fromAsset,
    toAsset,
    fromAmount,
    search: debouncedSearchValue,
  });

  const filteredOrders = useMemo(() => {
    if (!orders || assetTypeFilter === "all") return orders;

    return {
      ...orders,
      pages: orders.pages.map(page => {
        if (!page) return page;
        return {
          ...page,
          items: page.items.filter(order => {
            if (assetTypeFilter === "nft") {
              return order.fromAsset.type === "nft" || order.toAsset.type === "nft";
            }
            if (assetTypeFilter === "jetton") {
              return (order.fromAsset.type === "jetton" || order.fromAsset.type === "ton") && (order.toAsset.type === "jetton" || order.toAsset.type === "ton");
            }
            return true;
          })
        };
      })
    };
  }, [orders, assetTypeFilter]);

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const handleChangeAmount = useCallback(
    (value: string) => {
      setfromAmount(value);
    },
    [setfromAmount],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchValue(value);
    },
    [setSearchValue],
  );

  const handleAssetTypeFilterChange = useCallback(
    (value: string) => {
      setAssetTypeFilter(value);
    },
    [setAssetTypeFilter],
  );

  const handleOrderClick = useCallback(
    (order: MarketOrderDTO) => {
      navigate(order.uuid, {
        state: {
          mode,
          order,
        },
      });
    },
    [navigate, mode],
  );

  const { promptAsset, AssetsModalComponent } = useAssetsModal({
    assetsAddresses: marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [],
  });

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!fromAsset });

    setFromAsset(asset?.address || null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, fromAsset]);

  const handleToAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!toAsset });

    setToAsset(asset?.address || null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, toAsset]);

  const handleOrderInformationClick = useCallback(
    (addr?: string) => {
      if (!addr) {
        toast.error(t("ERRORS.CANT_FETCH"));
      }

      navigate(AppRoute.nfts + "/" + addr);
    },
    [navigate, t],
  );

  const fromAssetData = fromAsset
    ? marketSupportedAssets?.assets?.find((asset) =>
      asset.meta?.address ? Address.parse(asset.meta?.address).equals(Address.parse(fromAsset)) : undefined,
    )
    : undefined;

  const toAssetData = toAsset
    ? marketSupportedAssets?.assets?.find((asset) =>
      asset.meta?.address ? Address.parse(asset.meta?.address).equals(Address.parse(toAsset)) : undefined,
    )
    : undefined;

  return (
    <>
      <OrdersListPage
        assetTypeFilter={assetTypeFilter}
        formatTokenValue={formatTokenValue}
        fromAmount={fromAmount}
        fromAsset={fromAssetData}
        loaderComponent={LoaderComponent}
        mode={mode}
        orders={filteredOrders}
        searchValue={searchValue}
        toAsset={toAssetData}
        onAssetTypeFilterChange={handleAssetTypeFilterChange}
        onChangeAmountFilter={handleChangeAmount}
        onFromAssetClick={handleFromAssetClick}
        onGetCollectionName={getCollectionName}
        onOrderClick={handleOrderClick}
        onOrderInformationClick={handleOrderInformationClick}
        onSearchChange={handleSearchChange}
        onToAssetClick={handleToAssetClick}
      />

      {AssetsModalComponent}
    </>
  );
};
