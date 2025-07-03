import React from "react";

import { useTranslation } from "@arc/i18n";

import { AddIcon } from "@/assets/icons/add";
import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { ArrowUpIcon } from "@/assets/icons/arrow-up";
import { MessageQuestionIcon } from "@/assets/icons/message-question";
import { MinusIcon } from "@/assets/icons/minus";
import { PlusIcon } from "@/assets/icons/plus";
import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { JettonIcon } from "@/assets/icons/jetton";
import { NftIcon } from "@/assets/icons/nft";
import { Box } from "@/features/market/components/box";
import { IconButton } from "@/primitives/icon-button";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { TokenAmountInput } from "@/primitives/token-input";

import { AssetIcon } from "./components/asset-icon";
import { OrderFilter } from "./components/order-filter";
import { OrdersListSkeleton } from "./components/orders-list-skeleton";
import { type CoinDTO, type InfiniteData, type MarketOrderDTO, type MarketOrdersDTO, OrderStatus } from "./types";

interface MainPageProps {
  onMyOrdersClick: () => void;
  onSellClick: () => void;
  onSupportLinkClick: (url: string) => Promise<boolean>;
  onOrderCreate: () => void;
  isWalletConnected: boolean;

  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  marketOrders?: InfiniteData<MarketOrdersDTO | undefined, unknown>;
  marketOrdersLoaderComponent: React.ReactNode;
  formatTokenValue: (value: number | bigint | undefined) => string;
  onMarketOrderClick: (order: MarketOrderDTO) => void;
  fromAmount: string;
  onChangeAmountFilter: (value: string) => void;
  onFromAssetClick: () => void;
  onToAssetClick: () => void;
  onOrderInformationClick?: (addr?: string) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onGetCollectionName: (order: MarketOrderDTO) => string;
  assetTypeFilter?: string;
  onAssetTypeFilterChange?: (value: string) => void;
}

export const MainPage: React.FC<MainPageProps> = ({
  onMyOrdersClick,
  onSellClick,
  onSupportLinkClick,
  onOrderCreate,
  isWalletConnected,

  fromAsset,
  toAsset,
  marketOrders,
  marketOrdersLoaderComponent: MarketOrdersLoaderComponent,
  formatTokenValue,
  onMarketOrderClick,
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

  const assetTypeItems = [
    { label: t("ORDERS_LIST.ALL"), value: "all" },
    { label: t("ORDERS_LIST.JETTON"), value: "jetton", icon: JettonIcon },
    { label: t("ORDERS_LIST.NFTS"), value: "nft", icon: NftIcon },
  ];

  const [selectedAssetType, setSelectedAssetType] = React.useState(assetTypeFilter);

  return (
    <>
      <section className="flex flex-col gap-2">
        <h1 className="text-title-1 text-text font-medium">{t("MAIN.TITLE")}</h1>
        <div className="flex flex-col">
          <Box className="flex w-full items-center justify-around gap-3">
            <IconButton disabled={!isWalletConnected} icon={AddIcon} label={t("MAIN.MY_ORDERS")} onClick={onMyOrdersClick} />
            <IconButton disabled={!isWalletConnected} icon={ArrowUpIcon} label={t("MAIN.CREATE_ORDER")} onClick={onSellClick} />
          </Box>
          <List className="my-2 w-full">
            <ListItem
              leftBottomText={t("MAIN.NEED_HELP")}
              leftIcon={<MessageQuestionIcon className="stroke-accent" />}
              leftIconClassName="self-start"
              leftTopText={t("MAIN.NEED_HELP_ACTION")}
              rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
              withSeparator
              onClick={() => onSupportLinkClick("https://t.me/architecton_support")}
            />
          </List>
        </div>
      </section>

      <section className="">
        <div
          className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base mb-2"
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

        <div className="flex gap-2 overflow-auto mb-2">
          <OrderFilter
            className="my-0 text-nowrap"
            title={t("ORDERS_LIST.GIVEN_ASSET")}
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

        {onAssetTypeFilterChange && (
          <div className="flex gap-2 mb-2">
            {assetTypeItems.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                className={`rounded-xl px-4 font-medium py-2 text-[15px] flex items-center gap-2 ${selectedAssetType === value ? 'bg-accent' : 'bg-background-secondary'
                  }`}
                type="button"
                onClick={() => {
                  setSelectedAssetType(value);
                  onAssetTypeFilterChange?.(value);
                }}
              >
                {Icon && <Icon className="stroke-text" />}
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col">
          {!marketOrders && <OrdersListSkeleton />}

          {marketOrders?.pages.map((page, idx) => (
            <React.Fragment key={page?.page || idx}>
              {page?.items.map((order) => (
                <List key={order.uuid} className="mb-3" onClick={() => onMarketOrderClick(order)}>
                  <div className="flex flex-wrap items-center gap-3 border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
                    <div className="relative h-[54px] w-[54px]">
                      {(() => {
                        const hasNft = order.fromAsset.type === "nft" || order.toAsset.type === "nft";

                        if (hasNft) {
                          const nftAsset = order.fromAsset.type === "nft" ? order.fromAsset : order.toAsset;
                          const otherAsset = order.fromAsset.type === "nft" ? order.toAsset : order.fromAsset;

                          return (
                            <>
                              <AssetIcon
                                className="h-12 w-12 rounded-full"
                                image={nftAsset?.meta?.image || nftAsset?.meta?.imageData}
                              />
                              <AssetIcon
                                className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-solid"
                                image={otherAsset?.meta?.image || otherAsset?.meta?.imageData}
                              />
                            </>
                          );
                        } else {
                          return (
                            <>
                              <AssetIcon
                                className="h-12 w-12 rounded-full"
                                image={order.fromAsset?.meta?.image || order.fromAsset?.meta?.imageData}
                              />
                              <AssetIcon
                                className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 rounded-full border-2 border-solid"
                                image={order.toAsset?.meta?.image || order.toAsset?.meta?.imageData}
                              />
                            </>
                          );
                        }
                      })()}
                    </div>

                    <div className="flex grow flex-col">
                      <div className="flex items-center gap-1 text-sm">
                        <MinusIcon className="stroke-current" />
                        <div className="flex items-end gap-1">
                          <div className="text-title-2">{formatTokenValue(order.fromValue)}</div>
                          <div className="pb-0">
                            {order.fromAsset.type === "nft" ? order.fromAsset.meta?.name : order.fromAsset.meta?.symbol}
                          </div>
                        </div>
                      </div>

                      <div className="text-text-secondary flex items-center gap-1 text-sm">
                        <PlusIcon className="fill-text-secondary stroke-text-secondary h-3 w-3" />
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
                      onClick={() => onMarketOrderClick(order)}
                    >
                      {t("ORDERS_LIST.SWAP")}
                    </button>
                  </div>

                  <div className="flex flex-col px-4 py-3 text-base">
                    <div className="flex items-center">
                      <div className="text-text-secondary w-2/5">
                        {t("ORDERS_LIST.SELLER")}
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
                        {t("ORDERS_LIST.STATS")}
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

          {marketOrders?.pages[0]?.items.length === 0 && (
            <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
              {t("ORDERS_LIST.NO_ORDERS_FOUND")}
            </Box>
          )}
          {MarketOrdersLoaderComponent}
        </div>
      </section>
    </>
  );
};
