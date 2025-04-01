import { memo } from "react";

import { useTranslation } from "@arc/i18n";

import { ArrowCircleDown3Icon } from "@/assets/icons/arrow-circle-down-3";
import { InfoCircleIcon } from "@/assets/icons/info-circle";
import { LinearArrow3 } from "@/assets/icons/linear-arrow-3";
import { Skeleton } from "@/primitives/skeleton";
import { cn } from "@/utils/cn";

import { SwapInfoSkeleton } from "./swap-info-skeleton";
import { SwapSkeleton } from "./swap-skeleton";

interface SwapPageProps {
  isLoading: boolean;

  sendAssetBalance: string;
  sendAssetIcon: React.ReactNode;
  sendInput: React.ReactNode;
  sendAssetIsLoading: boolean;
  sendAssetSymbol?: string;
  sendAssetAmountInUSD: string;

  receiveAssetIcon: React.ReactNode;
  receiveInput: React.ReactNode;
  receiveAssetIsLoading: boolean;
  receiveAssetSymbol?: string;
  receiveAssetAmountInUSD: string;

  exchangeRate: string;
  priceImpact?: number;
  minReceived?: number;
  blockchainFee?: React.ReactNode;
  projectFee?: React.ReactNode;
  showInfo: boolean;

  onClearClick: () => void;
  onMaxClick: () => void;
  onSendAssetClick: () => void;
  onReceiveAssetClick: () => void;
  onReverce: () => void;
}

export const SwapPage: React.FC<SwapPageProps> = memo(
  ({
    isLoading,

    sendAssetBalance,
    sendAssetIcon,
    sendInput,
    sendAssetIsLoading,
    sendAssetSymbol,
    sendAssetAmountInUSD,

    receiveAssetIcon,
    receiveInput,
    receiveAssetIsLoading,
    receiveAssetSymbol,
    receiveAssetAmountInUSD,

    exchangeRate,
    // priceImpact,
    minReceived,
    blockchainFee,
    projectFee,
    showInfo,

    onClearClick,
    onMaxClick,
    onSendAssetClick,
    onReceiveAssetClick,
    onReverce,
  }) => {
    const { t } = useTranslation("swap");
    return (
      <>
        <h1 className="text-title-1 mb-4 mt-1 text-left font-medium">{t("SWAP")}</h1>
        <div className="bg-separator -mx-4 h-[1px] shrink-0" />

        <div className="relative">
          {sendAssetIsLoading ? (
            <SwapSkeleton />
          ) : (
            <div className="my-4 flex flex-col gap-3">
              <div className="text-headline flex flex-row justify-between pt-3 font-medium">
                <div className="text-text">{t("SEND")}</div>
                <div className="text-text-secondary font-medium">
                  {t("BALANCE")}: {sendAssetBalance}
                </div>
              </div>

              <div className="text-headline flex flex-row justify-between">
                <button
                  className="flex items-center gap-2 rounded-2xl bg-[#35A0E51F] px-3 py-2"
                  type="button"
                  onClick={onSendAssetClick}
                >
                  {sendAssetIcon}
                  <div className="text-headline text-text font-medium">{sendAssetSymbol}</div>
                  <ArrowCircleDown3Icon className="stroke-current" />
                </button>

                <div className="flex flex-row gap-2">
                  <button
                    className="border-accent text-accent rounded-xl border bg-transparent px-3 py-2"
                    type="button"
                    onClick={onClearClick}
                  >
                    {t("CLEAR")}
                  </button>
                  <button
                    className="border-accent text-accent rounded-xl border bg-transparent px-3 py-2"
                    type="button"
                    onClick={onMaxClick}
                  >
                    {t("UI.MAX")}
                  </button>
                </div>
              </div>

              <div className="text-headline flex flex-row justify-between">
                <div className="flex w-full flex-row items-end justify-between gap-2">
                  {sendInput}
                  <div className="text-text-secondary text-nowrap font-medium">
                    {sendAssetAmountInUSD && `$${sendAssetAmountInUSD}`}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="z-40 -mx-4 my-3 flex h-[1px] shrink-0 items-center justify-center bg-black/5 dark:bg-white/5">
          <button
            className="dark:bg-background-secondary flex h-10 w-10 items-center justify-center rounded-2xl border border-black/5 bg-white dark:border-white/5"
            type="button"
            onClick={onReverce}
          >
            <LinearArrow3 className="stroke-current" />
          </button>
        </div>

        {receiveAssetIsLoading ? (
          <SwapSkeleton />
        ) : (
          <div className="my-4 flex flex-col gap-3">
            <div className="text-headline flex flex-row justify-between pt-3 font-medium">
              <div className="text-text">{t("RECEIVE")}</div>
              <div className="text-text-secondary">{exchangeRate}</div>
            </div>

            <div className="text-headline flex flex-row justify-start">
              <button
                className="flex items-center gap-2 rounded-2xl bg-[#35A0E51F] px-3 py-2"
                type="button"
                onClick={onReceiveAssetClick}
              >
                {receiveAssetIcon}
                <div className="text-headline text-text font-medium">{receiveAssetSymbol}</div>
                <ArrowCircleDown3Icon className="stroke-current" />
              </button>
            </div>
            <div className="text-headline flex flex-row justify-between">
              <div className="flex w-full flex-row items-end justify-between gap-2">
                {receiveInput}
                {(isLoading && <Skeleton className="w-20" size="headline" />) || (
                  <div className="text-text-secondary text-nowrap font-medium">
                    {receiveAssetAmountInUSD && `$${receiveAssetAmountInUSD}`}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />

        {/* {(isLoading && <SwapInfoSkeleton />) ||
          (priceImpact && (
            <>
              <div className="text-text-secondary flex items-center justify-between py-3 text-base">
                <div>{t("PRICE_IMPACT")}</div>
                <div
                  className={cn(
                    "flex items-center justify-end gap-0.5",
                    priceImpact < 1 && "text-positive",
                    priceImpact >= 1 && priceImpact < 5 && "text-warning",
                    priceImpact >= 5 && "text-negative",
                  )}
                >
                  {`${priceImpact}%` || "-"}
                </div>
              </div>
              <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            </>
          ))} */}

        {(isLoading && <SwapInfoSkeleton />) ||
          (showInfo && !!minReceived && !!receiveAssetSymbol && (
            <>
              <div className="text-text-secondary flex items-center justify-between py-3 text-base">
                <div>{t("MIN_RECEIVED")}</div>
                <div className={cn(minReceived && "flex items-center gap-1 before:content-['≈']")}>
                  {`${minReceived} ${receiveAssetSymbol}`}
                </div>
              </div>
              <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            </>
          ))}

        {(isLoading && <SwapInfoSkeleton />) ||
          (showInfo && !!blockchainFee && (
            <>
              <div className="text-text-secondary flex items-center justify-between py-3 text-base">
                <div>{t("BLOCKCHAIN_FEE")}</div>
                <div>{blockchainFee}</div>
              </div>
              <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            </>
          ))}

        {showInfo && !!blockchainFee && (
          <>
            <div className="text-text-secondary flex items-center justify-between py-3 text-base">
              <div>{t("ARCHITECTON_FEE")}</div>
              <div>{projectFee}</div>
            </div>
            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
          </>
        )}

        {(isLoading && <SwapInfoSkeleton />) ||
          (showInfo && !!blockchainFee && (
            <>
              <div className="flex flex-row items-center justify-between gap-2 py-3">
                <div className="text-text-secondary text-base">{t("SWAP_DISCLAIMER")}</div>
                <div>
                  <InfoCircleIcon className="stroke-warning h-6 w-6" />
                </div>
              </div>
              <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            </>
          ))}
      </>
    );
  },
);

SwapPage.displayName = "SwapPage";
