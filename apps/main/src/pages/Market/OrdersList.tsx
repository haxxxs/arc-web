import type { CoinDTO } from "@/api/architecton/useWalletsInfo";
import type { MarketOrderDTO } from "@/api/market/useMyOrders";

import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useQueryState } from "nuqs";

import { useTonWallet } from "@arc/sdk";
import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";

import { useAssets } from "@/api/market/useAssets";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { TokenAmountInput } from "../Send/EnterAmount";

export const OrdersList = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { formatTokenValue } = useFormatter();
  const { data: marketSupportedAssetsRaw } = useAssets();
  const assetsModal = useAssetsModal();
  const activeWallet = useTonWallet();

  const marketSupportedAssets = useMemo(() => {
    const assetsArray = marketSupportedAssetsRaw?.assets.map((asset) => {
      if (asset.type === "ton") {
        return { ...asset, meta: { ...asset.meta, address: NATIVE_TON_ADDRESS } };
      }

      return asset;
    });

    return {
      assets: assetsArray as CoinDTO[],
      nfts: marketSupportedAssetsRaw?.nft,
    };
  }, [marketSupportedAssetsRaw]);

  const [mode] = useQueryState("mode", {
    defaultValue: "buy",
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

  const {
    data: orders,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinityOrders({ orderType: mode, fromAsset, toAsset, fromAmount });

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const textData = useMemo(
    () =>
      mode === "buy"
        ? {
            pageTitle: t("MARKET.ORDERS_LIST.BUYING"),
            primaryAssetLabel: t("MARKET.ORDERS_LIST.BUYING_ASSET"),
            secondaryAssetLabel: t("MARKET.ORDERS_LIST.GIVEN_ASSET"),
            buttonText: t("MARKET.ORDERS_LIST.BUY"),
            ownerLabel: t("MARKET.ORDERS_LIST.SELLER"),
            stats: t("MARKET.ORDERS_LIST.STATS"),
          }
        : {
            pageTitle: t("MARKET.ORDERS_LIST.SELLING"),
            primaryAssetLabel: t("MARKET.ORDERS_LIST.SELLING_ASSET"),
            secondaryAssetLabel: t("MARKET.ORDERS_LIST.RECEIVING_ASSET"),
            buttonText: t("MARKET.ORDERS_LIST.SELL"),
            ownerLabel: t("MARKET.ORDERS_LIST.BUYER"),
            stats: t("MARKET.ORDERS_LIST.STATS"),
          },
    [mode, t],
  );

  const onFromAssetSelect = useCallback(
    (_fromAsset?: CoinDTO) => {
      setFromAsset(_fromAsset?.meta?.address || null);
    },
    [setFromAsset],
  );

  const onToAssetSelect = useCallback(
    (_toAsset?: CoinDTO) => {
      setToAsset(_toAsset?.meta?.address || null);
    },
    [setToAsset],
  );

  const assetModalInitData = useMemo(
    () => ({
      assets: marketSupportedAssets?.assets,
      nfts: [],
      title: t("MARKET.ORDERS_LIST.BUYING_ASSET"),
      hidden: false,
      showResetButton: true,
    }),
    [marketSupportedAssets, t],
  );

  const handleChangeBuyingAsset = useCallback(() => {
    if (marketSupportedAssets) {
      assetsModal.init({
        ...assetModalInitData,
        onSelect: onFromAssetSelect,
        showResetButton: fromAsset !== null,
      });
    }
  }, [marketSupportedAssets, assetsModal, onFromAssetSelect, assetModalInitData, fromAsset]);

  const handleChangeGivenAsset = useCallback(() => {
    if (marketSupportedAssets) {
      assetsModal.init({
        ...assetModalInitData,
        onSelect: onToAssetSelect,
        showResetButton: toAsset !== null,
      });
    }
  }, [marketSupportedAssets, assetsModal, onToAssetSelect, assetModalInitData, toAsset]);

  const handleChangeAmount = useCallback(
    (value: string) => {
      setfromAmount(value);
    },
    [setfromAmount],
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

  console.log("orders", orders);

  return (
    <OrdersListPage
      assetsModalComponent={assetsModal.AssetsModalComponent}
      filterTokenAmountInput={
        <TokenAmountInput
          className="text-text w-full min-w-[3ch] border-none bg-transparent p-0 text-left text-base outline-none"
          disableStyle
          value={`${fromAmount}`}
          onChange={handleChangeAmount}
        />
      }
      formatTokenValue={formatTokenValue}
      fromAsset={marketSupportedAssets?.assets?.find((asset) => asset.meta?.address === fromAsset)}
      isWalletConnected={!!activeWallet}
      loaderComponent={LoaderComponent}
      mode={mode}
      orders={orders}
      textData={textData}
      toAsset={marketSupportedAssets?.assets?.find((asset) => asset.meta?.address === toAsset)}
      translate={t}
      onChangeBuyingAsset={handleChangeBuyingAsset}
      onChangeGivenAsset={handleChangeGivenAsset}
      onOrderClick={handleOrderClick}
    />
  );
};
