import React, { ChangeEventHandler, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useAtom } from "jotai";

import { OrderFilter } from "@arc/ui/features/market/components/order-filter";
import { useInfinityScroll } from "@arc/ui/hooks/useInfinityScroll";
import { Minus2Icon } from "@arc/ui/icons/minus2";
import { PlusIcon } from "@arc/ui/icons/plus";
import { List } from "@arc/ui/list";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { OrderStatus } from "@/api/market/useMyOrders";
import { createOrdersQueryParamsAtom } from "@/atoms/market";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const OrdersList = () => {
  const { state } = useLocation();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatTokenValue } = useFormatter();
  const [{ fromAsset, toAsset, fromValue }, setOrdersQueryParams] = useAtom(createOrdersQueryParamsAtom);
  const { data: orders, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityOrders(state.mode);
  const [showPrimaryAssetModal, setShowPrimaryAssetModal] = useState<boolean>();
  const [showSecondaryAssetModal, setShowSecondaryAssetModal] = useState<boolean>();
  const [textData, setTextData] = useState<any>();
  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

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

  const onPrimaryAssetSelect = useCallback((fromAsset?: CoinDTO) => {
    setOrdersQueryParams({ fromAsset });
    setShowPrimaryAssetModal(false);
  }, []);

  const onSecondaryAssetSelect = useCallback((toAsset?: CoinDTO) => {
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
    <div className="flex flex-col gap-4">
      <div className="text-title-1">{textData?.pageTitle}</div>
      <div className="flex items-stretch gap-2">
        <OrderFilter
          title={textData?.primaryAssetLabel}
          value={fromAsset?.meta?.name.toUpperCase() || t("MARKET.ORDERS_LIST.ALL")}
          onClick={buyingAssetHandler}
          className="my-0 text-nowrap"
          withIcon
        />
        <OrderFilter
          title={textData?.secondaryAssetLabel}
          value={toAsset?.meta?.name.toUpperCase() || t("MARKET.ORDERS_LIST.ALL")}
          onClick={givingAssetHandler}
          className="my-0 text-nowrap"
          withIcon
        />
        <OrderFilter title={t("MARKET.ORDERS_LIST.AMOUNT")} className="min-w-17 my-0 w-fit pr-3">
          <div className="flex items-end gap-1">
            <div
              className="relative flex min-w-5 max-w-44 items-stretch justify-stretch overflow-hidden overflow-x-auto"
              role="button"
              tabIndex={0}
              onClick={() => {}}
            >
              <input
                className="text-title-2 absolute bottom-0 w-full bg-transparent text-left text-transparent caret-current outline-none"
                type="text"
                value={fromValue}
                onChange={amountChangeHandler}
                placeholder="0"
                inputMode="numeric"
              />
              <div className="text-text-secondary text-title-2">
                {(fromValue !== "" && formatTokenValue(Number(fromValue))) || "0"}
              </div>
            </div>
          </div>
        </OrderFilter>
      </div>

      <div className="flex flex-col">
        {orders?.pages.map((page, pageIndex) => (
          <React.Fragment key={pageIndex}>
            {page?.items.map((order) => (
              <List key={order.uuid} className="mb-3">
                <div className="flex items-center gap-3 border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
                  <div className="relative">
                    <img
                      src={
                        order.fromAsset?.meta?.image ||
                        (order.fromAsset?.meta?.imageData &&
                          `data:image/png;base64, ${order.fromAsset?.meta?.imageData}`)
                      }
                      alt=""
                      className="h-12 w-12 rounded-full"
                    />
                    <img
                      src={
                        order.toAsset?.meta?.image ||
                        (order.toAsset?.meta?.imageData && `data:image/png;base64, ${order.toAsset?.meta?.imageData}`)
                      }
                      alt=""
                      className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-solid"
                    />
                  </div>
                  <div className="flex grow flex-col">
                    {state.mode === "buy" && (
                      <>
                        <div className="flex items-center gap-1 text-sm">
                          <PlusIcon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                            <div className="pb-0">{order.fromAsset.meta?.name}</div>
                          </div>
                        </div>
                        <div className="text-text-secondary flex items-center gap-1 text-sm">
                          <Minus2Icon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div>{formatTokenValue(order.toValue)}</div>
                            <div className="pb-[1px] text-xs">{order.toAsset.meta?.name}</div>
                          </div>
                        </div>
                      </>
                    )}
                    {state.mode === "sell" && (
                      <>
                        <div className="flex items-center gap-1 text-sm">
                          <Minus2Icon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                            <div className="pb-0">{order.fromAsset.meta?.name}</div>
                          </div>
                        </div>
                        <div className="text-text-secondary flex items-center gap-1 text-sm">
                          <PlusIcon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div>{formatTokenValue(order.toValue)}</div>
                            <div className="pb-[1px] text-xs">{order.toAsset.meta?.name}</div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="bg-accent rounded-2xl px-4 py-1 text-white disabled:opacity-50"
                    onClick={() => orderClickHandler(order.uuid)}
                    disabled={order.status !== OrderStatus.ACTIVE}
                  >
                    {textData?.buttonText}
                  </button>
                </div>
                <div className="flex flex-col px-4 py-3 text-base">
                  <div className="flex items-center">
                    <div className="text-text-secondary w-2/5">{textData?.ownerLabel}</div>
                    <div>{order?.userUsername}</div>
                  </div>
                  <div className="flex items-center">
                    <div className="text-text-secondary w-2/5">{textData?.stats}</div>
                    <div>{t("MARKET.ORDERS_LIST.STATS_VALUE", "", { total: order?.userTotalOrders })}</div>
                  </div>
                </div>
              </List>
            ))}
          </React.Fragment>
        ))}
        {LoaderComponent}
      </div>
    </div>
  );
};
