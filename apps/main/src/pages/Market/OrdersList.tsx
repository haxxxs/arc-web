import { ChangeEventHandler, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useAtom } from "jotai";

import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";
import { useInfinityScroll } from "@arc/ui/hooks/useInfinityScroll";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";
import { useAssets } from "@/api/market/useAssets";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { MarketOrderDTO } from "@/api/market/useMyOrders";
import { createOrdersQueryParamsAtom } from "@/atoms/market";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { TokenAmountInput } from "../Send/EnterAmount";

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

  const [textData, setTextData] = useState<any>();

  useEffect(() => {
    return () => {
      setOrdersQueryParams({
        fromAsset: undefined,
        toAsset: undefined,
        fromValue: "",
      });
    };
  }, []);

  useEffect(() => {
    const textData =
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
    setTextData(textData);
  }, [state.mode]);

  const buyingAssetHandler = useCallback(() => {
    if (assetsData) {
      assetsModal.init({
        assets: assetsData?.assets,
        nfts: [],
        title: t("MARKET.ORDERS_LIST.BUYING_ASSET"),
        hidden: false,
        showResetButton: true,
        onSelect: onFromAssetSelect,
      });
    }
  }, [assetsData]);

  const givingAssetHandler = useCallback(() => {
    console.log("buyingHandler");
    if (assetsData) {
      assetsModal.init({
        assets: assetsData?.assets,
        nfts: [],
        title: t("MARKET.ORDERS_LIST.BUYING_ASSET"),
        hidden: false,
        showResetButton: true,
        onSelect: onToAssetSelect,
      });
    }
  }, [assetsData]);

  const onFromAssetSelect = useCallback((fromAsset?: CoinDTO) => {
    setOrdersQueryParams({ fromAsset });
  }, []);

  const onToAssetSelect = useCallback((toAsset?: CoinDTO) => {
    setOrdersQueryParams({ toAsset });
  }, []);

  const amountChangeHandler = useCallback((value: string) => {
    const _v = Number(value);
    if (!isNaN(_v) && _v >= 0) {
      setOrdersQueryParams({ fromValue: value.toString() });
    } else {
      setOrdersQueryParams({ fromValue: "" });
    }
  }, []);

  const orderClickHandler = useCallback((order: MarketOrderDTO) => {
    navigate(order.uuid, {
      state: {
        mode: state.mode,
        order,
      },
    });
  }, []);

  return (
    <OrdersListPage
      fromAsset={fromAsset}
      toAsset={toAsset}
      textData={textData}
      orders={orders}
      buyingAssetHandler={buyingAssetHandler}
      givingAssetHandler={givingAssetHandler}
      orderClickHandler={orderClickHandler}
      formatTokenValue={formatTokenValue}
      loaderComponent={LoaderComponent}
      translate={t}
      mode={state.mode}
      assetsModalComponent={assetsModal.AssetsModalComponent}
      filterTokenAmountInput={
        <TokenAmountInput
          onChange={amountChangeHandler}
          value={fromValue as string}
          className="text-text w-full border-none bg-transparent p-0 text-left text-base outline-none"
          disableStyle
        />
      }
    />
  );
};
