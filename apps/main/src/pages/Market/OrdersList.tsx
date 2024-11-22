import type { CoinDTO } from "@/api/architecton/useWalletsInfo";
import type { MarketOrderDTO } from "@/api/market/useMyOrders";

import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useAtom } from "jotai";

import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";
import { useInfinityScroll } from "@arc/ui/hooks/useInfinityScroll";

import { useAssets } from "@/api/market/useAssets";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { createOrdersQueryParamsAtom } from "@/atoms/market";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { TokenAmountInput } from "../Send/EnterAmount";

interface OrdersListTextData {
  pageTitle: string;
  primaryAssetLabel: string;
  secondaryAssetLabel: string;
  buttonText: string;
  ownerLabel: string;
  stats: string;
}

export const OrdersList = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { t } = useTranslation();
  const { formatTokenValue } = useFormatter();
  const { data: assetsData } = useAssets();
  const assetsModal = useAssetsModal();

  const [{ fromAsset, toAsset, fromValue }, setOrdersQueryParams] = useAtom(createOrdersQueryParamsAtom);

  const { data: orders, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityOrders(state.mode);
  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const [textData, setTextData] = useState<OrdersListTextData>();

  useEffect(
    () => () => {
      setOrdersQueryParams({
        fromAsset: undefined,
        toAsset: undefined,
        fromValue: "",
      });
    },
    [setOrdersQueryParams],
  );

  useEffect(() => {
    const _textData =
      state.mode === "buy"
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
          };
    setTextData(_textData);
  }, [state.mode, t]);

  const onFromAssetSelect = useCallback(
    (_fromAsset?: CoinDTO) => {
      setOrdersQueryParams({ fromAsset: _fromAsset });
    },
    [setOrdersQueryParams],
  );

  const onToAssetSelect = useCallback(
    (_toAsset?: CoinDTO) => {
      setOrdersQueryParams({ toAsset: _toAsset });
    },
    [setOrdersQueryParams],
  );

  const getAssetModalInitData = () => ({
    assets: assetsData?.assets,
    nfts: [],
    title: t("MARKET.ORDERS_LIST.BUYING_ASSET"),
    hidden: false,
    showResetButton: true,
  });

  const buyingAssetHandler = useCallback(() => {
    if (assetsData) {
      assetsModal.init({
        ...getAssetModalInitData(),
        onSelect: onFromAssetSelect,
      });
    }
  }, [assetsData, assetsModal, onFromAssetSelect]);

  const givingAssetHandler = useCallback(() => {
    if (assetsData) {
      assetsModal.init({
        ...getAssetModalInitData(),
        onSelect: onToAssetSelect,
      });
    }
  }, [assetsData, assetsModal, onToAssetSelect]);

  const amountChangeHandler = useCallback((value: string) => {
    const _v = Number(value);
    if (!Number.isNaN(_v) && _v >= 0) {
      setOrdersQueryParams({ fromValue: value.toString() });
    } else {
      setOrdersQueryParams({ fromValue: "" });
    }
  }, []);

  const orderClickHandler = useCallback(
    (order: MarketOrderDTO) => {
      navigate(order.uuid, {
        state: {
          mode: state.mode,
          order,
        },
      });
    },
    [state.mode, navigate],
  );

  return (
    <OrdersListPage
      assetsModalComponent={assetsModal.AssetsModalComponent}
      buyingAssetHandler={buyingAssetHandler}
      filterTokenAmountInput={
        <TokenAmountInput
          className="text-text w-full border-none bg-transparent p-0 text-left text-base outline-none"
          disableStyle
          value={fromValue as string}
          onChange={amountChangeHandler}
        />
      }
      formatTokenValue={formatTokenValue}
      fromAsset={fromAsset}
      givingAssetHandler={givingAssetHandler}
      loaderComponent={LoaderComponent}
      mode={state.mode}
      orderClickHandler={orderClickHandler}
      orders={orders}
      textData={textData}
      toAsset={toAsset}
      translate={t}
    />
  );
};
