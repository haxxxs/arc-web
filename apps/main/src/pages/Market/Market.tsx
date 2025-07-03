import type { MarketOrderDTO } from "@arc/ui/features/market/types";

import React, { useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { type NFTMetaDTO } from "@arc/shared/api/architecton/useInfinityNFTs";
import { useAssets } from "@arc/shared/api/market/useAssets";
import { useCombinedInfinityOrders } from "@arc/shared/api/market/useInfinityOrders";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { MainPage } from "@arc/ui/features/market/main-page";

import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute, AppRoute } from "@/constants/routes";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { usePlatformFeature } from "@/hooks/platform";

export const Market: React.FC = () => {
  const { t } = useTranslation("market");
  const navigate = useNavigate();
  const lp = usePlatformFeature();
  const { openLink } = lp;

  const { formatTokenValue } = useFormatter();
  const activeWallet = useTonWallet();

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

  const { data: marketSupportedAssets } = useAssets();

  const {
    data: marketOrders,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCombinedInfinityOrders({
    fromAsset,
    toAsset,
    fromAmount,
    search: debouncedSearchValue,
  });

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const { promptAsset, AssetsModalComponent } = useAssetsModal({
    assetsAddresses: marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [],
  });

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

  const filteredMarketOrders = useMemo(() => {
    if (!marketOrders || assetTypeFilter === "all") return marketOrders;

    return {
      ...marketOrders,
      pages: marketOrders.pages.map(page => {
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
  }, [marketOrders, assetTypeFilter]);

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

  const handleMarketOrderClick = useCallback(
    (order: MarketOrderDTO) => {
      navigate(`${AppRoute.market}/orders/${order.uuid}`, {
        state: {
          mode: "combined",
          order,
        },
      });
    },
    [navigate],
  );

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!fromAsset });
    setFromAsset(asset?.address || null);
  }, [promptAsset, fromAsset]);

  const handleToAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!toAsset });
    setToAsset(asset?.address || null);
  }, [promptAsset, toAsset]);

  const handleOrderInformationClick = useCallback(
    (addr?: string) => {
      if (!addr) {
        toast.error(t("ERRORS.CANT_FETCH"));
        return;
      }
      navigate(AppRoute.nfts + "/" + addr);
    },
    [navigate, t],
  );

  return (
    <>
      <MainPage
        assetTypeFilter={assetTypeFilter}
        formatTokenValue={formatTokenValue}
        fromAmount={fromAmount}
        fromAsset={fromAssetData}
        isWalletConnected={!!activeWallet}
        marketOrders={filteredMarketOrders}
        marketOrdersLoaderComponent={LoaderComponent}
        searchValue={searchValue}
        toAsset={toAssetData}
        onAssetTypeFilterChange={handleAssetTypeFilterChange}
        onChangeAmountFilter={handleChangeAmount}
        onFromAssetClick={handleFromAssetClick}
        onGetCollectionName={getCollectionName}
        onMarketOrderClick={handleMarketOrderClick}
        onMyOrdersClick={() => navigate(MarketRoute.myOrders)}
        onOrderCreate={() => navigate(MarketRoute.create)}
        onOrderInformationClick={handleOrderInformationClick}
        onSearchChange={handleSearchChange}
        onSellClick={() => navigate(MarketRoute.create)}
        onSupportLinkClick={openLink}
        onToAssetClick={handleToAssetClick}
      />

      {AssetsModalComponent}
    </>
  );
};
