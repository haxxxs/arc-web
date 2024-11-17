import { ChangeEventHandler, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useAtom } from "jotai";

import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";
import { useInfinityScroll } from "@arc/ui/hooks/useInfinityScroll";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { createOrdersQueryParamsAtom } from "@/atoms/market";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const OrdersList = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { t } = useTranslation();
  const { formatTokenValue } = useFormatter();

  const [{ fromAsset, toAsset, fromValue }, setOrdersQueryParams] = useAtom(createOrdersQueryParamsAtom);

  const { data: orders, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityOrders(state.mode);
  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const [showPrimaryAssetModal, setShowPrimaryAssetModal] = useState<boolean>();
  const [showSecondaryAssetModal, setShowSecondaryAssetModal] = useState<boolean>();
  const [textData, setTextData] = useState<any>();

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

  const buyingAssetHandler = () => {
    setShowPrimaryAssetModal(!showPrimaryAssetModal);
  };

  const givingAssetHandler = () => {
    setShowSecondaryAssetModal(!showSecondaryAssetModal);
  };

  const onFromAssetSelect = useCallback((fromAsset?: CoinDTO) => {
    setOrdersQueryParams({ fromAsset });
    setShowPrimaryAssetModal(false);
  }, []);

  const onToAssetSelect = useCallback((toAsset?: CoinDTO) => {
    setOrdersQueryParams({ toAsset });
    setShowSecondaryAssetModal(false);
  }, []);

  const amountChangeHandler: ChangeEventHandler<HTMLInputElement> = (e) => {
    const value = e.currentTarget.value;
    const _v = Number(value);
    if (!isNaN(_v) && _v >= 0) {
      setOrdersQueryParams({ fromValue: value.toString() });
    } else {
      setOrdersQueryParams({ fromValue: "" });
    }
  };

  const orderClickHandler = useCallback((uuid: string) => {
    navigate(uuid);
  }, []);

  return (
    <OrdersListPage
      fromAsset={fromAsset}
      toAsset={toAsset}
      fromValue={fromValue}
      textData={textData}
      orders={orders}
      buyingAssetHandler={buyingAssetHandler}
      givingAssetHandler={givingAssetHandler}
      onFromAssetSelect={onFromAssetSelect}
      onToAssetSelect={onToAssetSelect}
      amountChangeHandler={amountChangeHandler}
      orderClickHandler={orderClickHandler}
      formatTokenValue={formatTokenValue}
      loaderComponent={LoaderComponent}
      translate={t}
      mode={state.mode}
    />
  );
};
