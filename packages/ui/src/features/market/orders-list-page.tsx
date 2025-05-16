import type { CoinDTO, InfiniteData, MarketOrderDTO, MarketOrdersDTO } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { MinusIcon } from "@/assets/icons/minus";
import { PlusIcon } from "@/assets/icons/plus";
import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { Box } from "@/features/market/components/box";
import { List } from "@/primitives/list";
import { TokenAmountInput } from "@/primitives/token-input";

import { AssetIcon } from "./components/asset-icon";
import { OrderFilter } from "./components/order-filter";
import { OrdersListSkeleton } from "./components/orders-list-skeleton";
import { OrderStatus } from "./types";
import { TabGroup } from "@/primitives/tab-group";

interface OrdersListPageProps {
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;

  orders?: InfiniteData<MarketOrdersDTO | undefined, unknown>;
  mode?: string;
  loaderComponent: React.ReactNode;

  formatTokenValue: (value: number | bigint | undefined) => string;
  onOrderClick: (order: MarketOrderDTO) => void;
  fromAmount: string;
  onChangeAmountFilter: (value: string) => void;
  onFromAssetClick: () => void;
  onToAssetClick: () => void;
  onOrderInformationClick?: (addr?: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onGetCollectionName: (order: MarketOrderDTO) => string;

  // New props for asset type filter
  assetTypeFilter?: string;
  onAssetTypeFilterChange?: (value: string) => void;
}

export const OrdersListPage: React.FC<OrdersListPageProps> = ({
  loaderComponent: LoaderComponent,

  fromAsset,
  toAsset,
  orders,
  mode,
  formatTokenValue,

  onOrderClick,
  fromAmount,
  onChangeAmountFilter,
  onFromAssetClick,
  onToAssetClick,
  onOrderInformationClick,
  searchValue,
  onSearchChange,
  onGetCollectionName,

  assetTypeFilter = "all",
  onAssetTypeFilterChange,
}) => {
  const { t } = useTranslation("market");

  const FromAssetPrefix = mode === "buy" ? PlusIcon : MinusIcon;
  const ToAssetPrefix = mode === "buy" ? MinusIcon : PlusIcon;

  // Define asset type tabs
  const assetTypeItems = [
    { label: t("ORDERS_LIST.ALL"), value: "all" },
    { label: t("ORDERS_LIST.TOKENS"), value: "jetton" },
    { label: t("ORDERS_LIST.NFTS"), value: "nft" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="text-title-1 font-medium">
        {mode === "buy" ? t("ORDERS_LIST.BUYING") : t("ORDERS_LIST.SELLING")}
      </div>

      <div
        className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
        role="presentation"
      >
        <SearchNormalIcon className="stroke-text-secondary h-6 w-6 shrink-0" />

        <input
          className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 min-w-[2ch] grow outline-none"
          placeholder={t("UI.SEARCH")}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Asset type filter */}
      {onAssetTypeFilterChange && (
        <div className="flex items-center justify-center mb-2">
          <TabGroup
            className="rounded-lg bg-[#f2f3f5] p-0.5 text-base dark:bg-[#0000001f]"
            items={assetTypeItems}
            size="xs"
            value={assetTypeFilter}
            onSelect={(value) => onAssetTypeFilterChange?.(value)}
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 overflow-auto">
        {/* <OrderFilter
          className="my-0 text-nowrap"
          title={mode === "buy" ? t("ORDERS_LIST.BUYING_ASSET") : t("ORDERS_LIST.SELLING_ASSET")}
          value={fromAsset?.meta?.symbol || t("ORDERS_LIST.ALL")}
          withIcon
          onClick={onFromAssetClick}
        /> */}

        <OrderFilter
          className="my-0 text-nowrap"
          title={mode === "buy" ? t("ORDERS_LIST.GIVEN_ASSET") : t("ORDERS_LIST.RECEIVING_ASSET")}
          value={toAsset?.meta?.symbol || t("ORDERS_LIST.ALL")}
          withIcon
          onClick={onToAssetClick}
        />

        <OrderFilter className="my-0 pr-3" title={t("ORDERS_LIST.AMOUNT")}>
          <TokenAmountInput
            className="text-text max-w-[100px] border-none bg-transparent p-0 text-left text-base outline-none"
            disableStyle
            value={fromAmount}
            onChange={onChangeAmountFilter}
          />
        </OrderFilter>
      </div>

      <div className="flex flex-col">
        {/* TODO: use isLoading? */}
        {!orders && <OrdersListSkeleton />}

        {orders?.pages.map((page, idx) => (
          <React.Fragment key={page?.page || idx}>
            {page?.items.map((order) => (
              <List key={order.uuid} className="mb-3">
                <div className="flex flex-wrap items-center gap-3 border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
                  <div className="relative h-[54px] w-[54px]">
                    <AssetIcon
                      className="h-12 w-12 rounded-full"
                      image={order.fromAsset?.meta?.image || order.fromAsset?.meta?.imageData}
                    />
                    <AssetIcon
                      className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-solid"
                      image={order.toAsset?.meta?.image || order.toAsset?.meta?.imageData}
                    />
                  </div>

                  <div className="flex grow flex-col">
                    <div className="flex items-center gap-1 text-sm">
                      <FromAssetPrefix className="stroke-current" />
                      <div className="flex items-end gap-1">
                        <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                        <div className="pb-0">
                          {order.fromAsset.type === "nft" ? order.fromAsset.meta?.name : order.fromAsset.meta?.symbol}
                        </div>
                      </div>
                    </div>

                    <div className="text-text-secondary flex items-center gap-1 text-sm">
                      <ToAssetPrefix className="fill-text-secondary stroke-text-secondary h-3 w-3" />
                      <div className="flex items-end gap-1">
                        <div>{formatTokenValue(order.toValue)}</div>
                        <div className="text-caption-3 pb-0.5">
                          {order.toAsset.type === "nft" ? order.toAsset.meta?.name : order.toAsset.meta?.symbol}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    className="bg-accent text-headline ml-auto rounded-2xl px-4 py-1 text-white disabled:opacity-50"
                    disabled={order.status !== OrderStatus.ACTIVE}
                    type="button"
                    onClick={() => onOrderClick(order)}
                  >
                    {mode === "buy" ? t("ORDERS_LIST.BUY") : t("ORDERS_LIST.SELL")}
                  </button>
                </div>

                <div className="flex flex-col px-4 py-3 text-base">
                  <div className="flex items-center">
                    <div className="text-text-secondary w-2/5">
                      {mode === "buy" ? t("ORDERS_LIST.SELLER") : t("ORDERS_LIST.BUYER")}
                    </div>
                    <div>{order?.userUsername}</div>
                  </div>

                  {(order.fromAsset.type === "nft" || order.toAsset.type === "nft") && onGetCollectionName(order) && (
                    <div className="flex items-center">
                      <div className="text-text-secondary w-2/5">
                        {t("ORDERS_LIST.COLLECTION")}
                      </div>
                      <div>
                        {onGetCollectionName(order)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center">
                    <div className="text-text-secondary w-2/5">
                      {mode === "buy" ? t("ORDERS_LIST.STATS") : t("ORDERS_LIST.STATS")}
                    </div>
                    <div>{t("ORDERS_LIST.STATS_VALUE", { total: order?.userTotalOrders })}</div>
                  </div>

                  {(order.fromAsset.type === "nft" || order.toAsset.type === "nft") && (
                    <div className="-mx-4 flex shrink-0 flex-col items-center">
                      <div className="mt-3 h-[1px] w-full bg-black/5 dark:bg-white/5" />
                      <button
                        className="text-accent text-headline w-full border-0 bg-transparent pt-3"
                        type="button"
                        onClick={() =>
                          onOrderInformationClick?.(
                            order.fromAsset.type === "nft"
                              ? order.fromAsset.meta?.address
                              : order.toAsset.meta?.address,
                          )
                        }
                      >
                        {t("ORDERS_LIST.INFORMATION")}
                      </button>
                    </div>
                  )}
                </div>
              </List>
            ))}
          </React.Fragment>
        ))}

        {orders?.pages[0]?.items.length === 0 && (
          <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
            {t("ORDERS_LIST.NO_ORDERS_FOUND")}
          </Box>
        )}
        {LoaderComponent}
      </div>
    </div>
  );
};
