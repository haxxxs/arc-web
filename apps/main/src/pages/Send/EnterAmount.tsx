import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { trimAddress, useTonWallet } from "@arc/sdk";
import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { cn } from "@arc/ui/cn";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { Image } from "@arc/ui/image";
import { TokenAmountInput } from "@arc/ui/token-input";

import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";
import { serializeSendParams } from "@/utils/serialize";

export const EnterAmount = ({ assetAddress, toAddress }: { assetAddress: string; toAddress?: string }) => {
  const { t } = useTranslation("wallet");
  const activeWallet = useTonWallet();
  const { data: asset } = useAssetDetails(assetAddress);
  const balanceInNano = useAssetBalance({ assetAddress, walletAddress: activeWallet?.address });

  const navigate = useNavigate();
  const { formatCurrency, formatFromNano } = useFormatter();

  const [amount, setAmount] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const amountInUsd = useMemo(() => {
    const assetPrice = asset?.asset.dex_price_usd || asset?.asset.third_party_price_usd;

    if (!assetPrice) return null;
    if (Number.isNaN(Number(amount))) return null;
    if (Number.isNaN(Number(assetPrice))) return null;

    return formatCurrency(Number(amount) * Number(assetPrice));
  }, [amount, asset?.asset.dex_price_usd, asset?.asset.third_party_price_usd, formatCurrency]);

  const balance = useMemo(() => {
    if (!balanceInNano || balanceInNano === "0") return 0;
    const formattedValue = formatFromNano(balanceInNano, asset?.asset.decimals);
    if (formattedValue === "N/A") return 0;
    const formattedBalance = Number(formattedValue);
    return Number.isNaN(formattedBalance) ? 0 : formattedBalance;
  }, [balanceInNano, asset?.asset.decimals, formatFromNano]);

  const isEnoughBalance = useMemo(() => balance >= Number(amount), [balance, amount]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <ShowMainButton
      hidden={!isEnoughBalance || !amount || amount === "0"}
      title={t("UI.CONTINUE")}
      onClick={() => {
        navigate(`${AppRoute.send}${serializeSendParams({ assetAddress, toAddress, amount })}`);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2">
          <ArrowCircleUp2Icon className="bg-accent flex h-8 w-8 items-center justify-center rounded-full stroke-white p-1" />

          <h2 className="text-title-2 text-text font-medium">
            {t("SEND.SEND_TO", { address: trimAddress(toAddress) })}
          </h2>
        </div>

        <div className="bg-separator -mx-4 my-4 h-0.5 w-[calc(100%+2rem)]" />

        <div
          className="flex h-16 max-w-full gap-3 pb-2 pt-3"
          role="presentation"
          onClick={() => inputRef.current?.focus()}
        >
          <TokenAmountInput
            ref={inputRef}
            className={cn("text-text bg-background w-0 text-[40px] font-medium outline-none", {
              "text-negative placeholder:text-negative": !isEnoughBalance,
            })}
            decimals={asset?.asset.decimals}
            value={amount}
            onChange={(value) => setAmount(value)}
          />
          <div
            className={cn("text-text-secondary flex-shrink-0 self-end text-[20px] font-medium", {
              "text-negative": !isEnoughBalance,
            })}
          >
            {asset?.asset.symbol}
          </div>
        </div>

        {amountInUsd && isEnoughBalance && (
          <div className="text-text-secondary text-headline overflow-hidden text-ellipsis whitespace-nowrap">
            ≈ $ {amountInUsd}
          </div>
        )}

        {!isEnoughBalance && <div className="text-negative text-headline">{t("SEND.NOT_ENOUGH_BALANCE")}</div>}

        <div className="mt-auto flex items-center gap-2 pt-3">
          <div className="h-8 w-8 flex-shrink-0">
            <Image
              alt={asset?.asset.display_name || ""}
              className="h-full w-full rounded-full"
              src={asset?.asset.image_url || ""}
            />
          </div>

          <div className="flex w-full flex-col gap-0.5">
            <div className="text-caption-1 text-text-secondary">{t("SEND.FROM_BALANCE")}</div>
            <div className="text-subhead text-text">
              {balance} {asset?.asset.symbol}
            </div>
          </div>

          <div className="flex items-center justify-center">
            <button
              className="text-accent text-headline rounded-2xl bg-[#07ACFF1F] px-4 py-1.5 font-medium"
              type="button"
              onClick={() => setAmount(String(balance))}
            >
              {t("UI.MAX")}
            </button>
          </div>
        </div>
      </div>
    </ShowMainButton>
  );
};
