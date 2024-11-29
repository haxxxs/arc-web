import type { CoinDTO, InfiniteData, MarketOrderDTO, MarketOrdersDTO } from "./types";

import React from "react";

import { MinusIcon } from "@/assets/icons/minus";
import { PlusIcon } from "@/assets/icons/plus";
import { Box } from "@/primitives/box";
import { List } from "@/primitives/list";

import { AssetIcon } from "./components/asset-icon";
import { OrderFilter } from "./components/order-filter";
import { OrdersListSkeleton } from "./components/orders-list-skeleton";
import { MarketMode, OrderStatus } from "./types";

interface OrdersListTextData {
  pageTitle: string;
  primaryAssetLabel: string;
  secondaryAssetLabel: string;
  buttonText: string;
  ownerLabel: string;
  stats: string;
}

interface OrdersListPageProps {
  assetsModalComponent: React.ReactNode;
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  textData?: OrdersListTextData;
  orders?: InfiniteData<MarketOrdersDTO | undefined, unknown>;
  mode?: string;
  formatTokenValue: (value: number | bigint | undefined) => string;
  loaderComponent: React.ReactNode;
  filterTokenAmountInput: React.ReactNode;
  translate: (key: string, options?: Record<string, unknown>) => string;

  onChangeBuyingAsset: () => void;
  onChangeGivenAsset: () => void;
  onOrderClick: (order: MarketOrderDTO) => void;
  isWalletConnected?: boolean;
}

export const OrdersListPage: React.FC<OrdersListPageProps> = ({
  assetsModalComponent: AssetsModalComponent,
  loaderComponent: LoaderComponent,

  fromAsset,
  toAsset,
  textData,
  orders,
  mode,
  formatTokenValue,
  filterTokenAmountInput,
  translate,

  onChangeBuyingAsset,
  onChangeGivenAsset,
  onOrderClick,
  isWalletConnected,
}) => (
  <div className="flex flex-col gap-4">
    <div className="text-title-1 font-medium">{textData?.pageTitle}</div>
    <div className="flex items-stretch gap-2">
      <OrderFilter
        className="my-0 text-nowrap"
        disabled={!isWalletConnected}
        title={textData?.primaryAssetLabel}
        value={fromAsset?.meta?.symbol || translate("MARKET.ORDERS_LIST.ALL")}
        withIcon
        onClick={onChangeBuyingAsset}
      />
      <OrderFilter
        className="my-0 text-nowrap"
        disabled={!isWalletConnected}
        title={textData?.secondaryAssetLabel}
        value={toAsset?.meta?.symbol || translate("MARKET.ORDERS_LIST.ALL")}
        withIcon
        onClick={onChangeGivenAsset}
      />

      <OrderFilter className="my-0 pr-3" title={translate("MARKET.ORDERS_LIST.AMOUNT")}>
        <div>{filterTokenAmountInput}</div>
      </OrderFilter>
    </div>

    <div className="flex flex-col">
      {!orders && <OrdersListSkeleton />}
      {orders?.pages.map((page, idx) => (
        <React.Fragment key={page?.page || idx}>
          {page?.items.map((order) => (
            <List key={order.uuid} className="mb-3">
              <div className="flex items-center gap-3 border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
                <div className="relative h-[54px] w-[54px]">
                  <AssetIcon
                    className="h-12 w-12 rounded-full"
                    image={order.fromAsset?.meta?.image}
                    imageData={order.fromAsset?.meta?.imageData}
                  />
                  <AssetIcon
                    className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-solid"
                    image={order.toAsset?.meta?.image}
                    imageData={order.toAsset?.meta?.imageData}
                  />
                </div>
                <div className="flex grow flex-col">
                  {mode === MarketMode.BUY && (
                    <>
                      <div className="flex items-center gap-1 text-sm">
                        <PlusIcon className="stroke-current" />
                        <div className="flex items-end gap-1">
                          <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                          <div className="pb-0">{order.fromAsset.meta?.symbol}</div>
                        </div>
                      </div>
                      <div className="text-text-secondary flex items-center gap-1 text-sm">
                        <MinusIcon className="fill-text-secondary stroke-text-secondary h-3 w-3" />
                        <div className="flex items-end gap-1">
                          <div>{formatTokenValue(order.toValue)}</div>
                          <div className="text-caption-3 pb-0.5">{order.toAsset.meta?.symbol}</div>
                        </div>
                      </div>
                    </>
                  )}
                  {mode === MarketMode.SELL && (
                    <>
                      <div className="flex items-center gap-1 text-sm">
                        <MinusIcon className="fill-text stroke-text h-3 w-3" />
                        <div className="flex items-end gap-1">
                          <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                          <div className="pb-0">{order.fromAsset.meta?.symbol}</div>
                        </div>
                      </div>
                      <div className="text-text-secondary flex items-center gap-1 text-sm">
                        <PlusIcon className="stroke-current" />
                        <div className="flex items-end gap-1">
                          <div>{formatTokenValue(order.toValue)}</div>
                          <div className="text-caption-3 pb-0.5">{order.toAsset.meta?.symbol}</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <button
                  className="bg-accent text-headline rounded-2xl px-4 py-1 text-white disabled:opacity-50"
                  disabled={order.status !== OrderStatus.ACTIVE}
                  type="button"
                  onClick={() => onOrderClick(order)}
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
                  <div>{translate("MARKET.ORDERS_LIST.STATS_VALUE", { total: order?.userTotalOrders })}</div>
                </div>
              </div>
            </List>
          ))}
        </React.Fragment>
      ))}
      {orders?.pages[0]?.items.length === 0 && isWalletConnected && (
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          {translate("MARKET.ORDERS_LIST.NO_ORDERS_FOUND")}
        </Box>
      )}
      {orders && !isWalletConnected && (
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          {translate("MARKET.ORDERS_LIST.NO_WALLET_CONNECTED")}
        </Box>
      )}
      {LoaderComponent}
      {AssetsModalComponent}
    </div>
  </div>
);
