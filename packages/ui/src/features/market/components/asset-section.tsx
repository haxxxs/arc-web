import React, { memo } from "react";

import { useTranslation } from "@arc/i18n";

import { CloseCircleIcon } from "@/assets/icons/close-circle";
import { Image } from "@/primitives/image";
import { Section } from "@/primitives/section";
import { Skeleton } from "@/primitives/skeleton";
import { TokenAmountInput } from "@/primitives/token-input";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import { type CreateOrderAssetData } from "../types";
import { Box } from "./box";

interface AssetSectionProps {
  icon: React.ReactNode;
  title: string;
  asset: CreateOrderAssetData;
  isValid: boolean;
  amount: string;
  hideBalance?: boolean;
  onChange?: (value: string) => void;
}

export const AssetSection = memo(
  ({ icon, title, asset, isValid, amount, hideBalance = false, onChange }: AssetSectionProps) => {
    const { t } = useTranslation("market");

    if (asset.isLoading) {
      return (
        <Section leftIcon={icon} title={title}>
          <Box>
            <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
              <Skeleton className="h-[46px] w-[46px] rounded-full" />

              <Skeleton className="w-10" size="title-2" />

              <Skeleton className="ml-auto w-10" size="title-2" />
            </div>

            {!hideBalance && (
              <div className="flex grow items-center justify-between px-4 py-3 text-base">
                <Skeleton className="w-32" size="base" />
                <Skeleton size="base" />
              </div>
            )}
          </Box>
        </Section>
      );
    }

    if (!asset.isLoading && !asset.title) {
      return (
        <Section leftIcon={icon} title={title}>
          <div className={cn("flex grow items-center gap-3 border-b border-black/5")}>
            <CloseCircleIcon className="stroke-negative h-[46px] w-[46px] shrink-0" />
            <div className="text-headline text-negative">{t("ORDER.ASSET_NOT_FOUND")}</div>
          </div>
        </Section>
      );
    }

    return (
      <Section leftIcon={icon} title={title}>
        {asset.type === "nft" && (
          <Box>
            <div className={cn("flex grow items-center gap-3 px-4 py-3")}>
              <Image alt={asset.title || ""} className="h-[46px] w-[46px] rounded-xl" src={getImageUrl(asset.image)} />
              <div className="text-title-2 grow">{asset.description || asset.title}</div>
            </div>
          </Box>
        )}

        {asset.type !== "nft" && (
          <Box>
            <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
              <Image
                alt={asset.title || ""}
                className="h-[46px] w-[46px] rounded-full"
                src={getImageUrl(asset.image)}
              />

              <div className="text-title-2 grow text-nowrap">{asset.description || asset.title}</div>

              <div
                className={cn("text-text", {
                  "text-negative placeholder:text-negative": !isValid,
                })}
              >
                <TokenAmountInput
                  className={cn("text-title-2 w-full border-none bg-transparent p-0 text-right outline-none")}
                  disableStyle
                  value={amount}
                  onChange={onChange}
                />
              </div>
            </div>

            {!hideBalance && (
              <div className="flex grow items-center justify-between px-4 py-3 text-base">
                <div>{t("ORDER.YOUR_BALANCE")}</div>
                <div>{asset.balance || 0}</div>
              </div>
            )}
          </Box>
        )}

        {asset.isNotSupported && (
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <CloseCircleIcon className="stroke-negative h-6 w-6 shrink-0" />
            <div className="text-headline text-negative">{t("ORDER.ASSET_NOT_SUPPORTED")}</div>
          </div>
        )}
      </Section>
    );
  },
);

AssetSection.displayName = "AssetSection";
