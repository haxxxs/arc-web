import React, { ChangeEventHandler } from "react";

import { Minus2Icon } from "@/assets/icons/minus2";
import { PlusIcon } from "@/assets/icons/plus";
import { List } from "@/primitives/list";

import { AssetIcon } from "./components/asset-icon";
import { OrderFilter } from "./components/order-filter";
import { CoinDTO, InfiniteData, MarketOrderDTO, MarketOrdersDTO, OrderStatus } from "./types";

interface OrdersListPageProps {
  assetsModalComponent: React.ReactNode;
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  textData?: any;
  orders?: InfiniteData<MarketOrdersDTO | undefined, unknown>;
  mode?: string;
  buyingAssetHandler: () => void;
  givingAssetHandler: () => void;
  orderClickHandler: (order: MarketOrderDTO) => void;
  formatTokenValue: (value: number | bigint | undefined) => string;
  loaderComponent: React.ReactNode;
  filterTokenAmountInput: React.ReactNode;
  translate: (key: string, options?: any) => string;
}

export const OrdersListPage: React.FC<OrdersListPageProps> = ({
  assetsModalComponent,
  fromAsset,
  toAsset,
  textData,
  orders,
  mode,
  buyingAssetHandler,
  givingAssetHandler,
  orderClickHandler,
  formatTokenValue,
  loaderComponent,
  filterTokenAmountInput,
  translate,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="text-title-1">{textData?.pageTitle}</div>
      <div className="flex items-stretch gap-2">
        <OrderFilter
          title={textData?.primaryAssetLabel}
          value={fromAsset?.meta?.symbol || translate("MARKET.ORDERS_LIST.ALL")}
          onClick={buyingAssetHandler}
          className="my-0 text-nowrap"
          withIcon
        />
        <OrderFilter
          title={textData?.secondaryAssetLabel}
          value={toAsset?.meta?.symbol || translate("MARKET.ORDERS_LIST.ALL")}
          onClick={givingAssetHandler}
          className="my-0 text-nowrap"
          withIcon
        />
        <OrderFilter title={translate("MARKET.ORDERS_LIST.AMOUNT")} className="min-w-17 my-0 w-fit pr-3">
          <div className="flex items-end gap-1">
            <div
              className="relative flex min-w-5 max-w-44 items-stretch justify-stretch overflow-hidden overflow-x-auto"
              role="button"
              tabIndex={0}
              onClick={() => {}}
            >
              {filterTokenAmountInput}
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
                    {mode === "buy" && (
                      <>
                        <div className="flex items-center gap-1 text-sm">
                          <PlusIcon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                            <div className="pb-0">{order.fromAsset.meta?.symbol}</div>
                          </div>
                        </div>
                        <div className="text-text-secondary flex items-center gap-1 text-sm">
                          <Minus2Icon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div>{formatTokenValue(order.toValue)}</div>
                            <div className="pb-[1px] text-xs">{order.toAsset.meta?.symbol}</div>
                          </div>
                        </div>
                      </>
                    )}
                    {mode === "sell" && (
                      <>
                        <div className="flex items-center gap-1 text-sm">
                          <Minus2Icon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                            <div className="pb-0">{order.fromAsset.meta?.symbol}</div>
                          </div>
                        </div>
                        <div className="text-text-secondary flex items-center gap-1 text-sm">
                          <PlusIcon className="stroke-current" />
                          <div className="flex items-end gap-1">
                            <div>{formatTokenValue(order.toValue)}</div>
                            <div className="pb-[1px] text-xs">{order.toAsset.meta?.symbol}</div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="bg-accent rounded-2xl px-4 py-1 text-white disabled:opacity-50"
                    onClick={() => orderClickHandler(order)}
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
                    <div>{translate("MARKET.ORDERS_LIST.STATS_VALUE", { total: order?.userTotalOrders })}</div>
                  </div>
                </div>
              </List>
            ))}
          </React.Fragment>
        ))}
        {loaderComponent}
        {assetsModalComponent}
      </div>
    </div>
  );
};
