import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";

import { useAssetDetails } from "@/api/stonFi/useAssetDetails";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { useAssetBalance } from "@/hooks/useAssetBalance";
import { useFormatter } from "@/utils/hooks/useFormatter";
import { serializeSendParams } from "@/utils/serialize";

export const EnterAmount = ({ assetAddress, toAddress }: { assetAddress: string; toAddress: string }) => {
  const { t } = useTranslation("wallet");
  const { data: asset } = useAssetDetails(assetAddress);
  const balanceInNano = useAssetBalance(assetAddress);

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

  const balance = useMemo(
    () => Number(formatFromNano(balanceInNano, asset?.asset.decimals)),
    [balanceInNano, asset?.asset.decimals, formatFromNano],
  );

  const isEnoughBalance = useMemo(() => {
    if (assetAddress !== NATIVE_TON_ADDRESS) return balance >= Number(amount);

    return balance >= Number(amount) + 0.01;
  }, [balance, amount, assetAddress]);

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

        <div className="flex h-16 max-w-full gap-3 pb-2 pt-3">
          <TokenAmountInput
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
            <img alt={asset?.asset.display_name} className="h-full w-full rounded-full" src={asset?.asset.image_url} />
          </div>

          <div className="flex w-full flex-col gap-0.5">
            <div className="text-caption-1 text-text-secondary">{t("SEND.FROM_BALANCE")}</div>
            <div className="text-subhead text-text">
              {balance} {asset?.asset.symbol}
            </div>
          </div>
        </div>
      </div>
    </ShowMainButton>
  );
};

interface TokenAmountInputProps {
  className?: string;
  disableStyle?: boolean;
  value: string;
  decimals?: number;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export const TokenAmountInput: React.FC<TokenAmountInputProps> = forwardRef<HTMLInputElement, TokenAmountInputProps>(
  ({ className, disableStyle = false, onChange, value, decimals = 9, placeholder, onBlur }, ref) => {
    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      let newValue = event.target.value;

      newValue = newValue.replace(",", ".");

      const regex = new RegExp(`^(\\d*\\.?\\d{0,${decimals}})$`);

      if (regex.test(newValue) || newValue === "") {
        onChange(newValue);
      }
    };

    const style = useMemo(() => {
      if (disableStyle) return {};

      const fontSize = value.length < 10 ? 40 : 40 - (value.length - 10);

      return {
        width: `${value.length}ch`,
        lineHeight: 1,
        fontSize: fontSize > 30 ? fontSize : "30px",
      };
    }, [value, disableStyle]);

    return (
      <input
        ref={ref}
        autoComplete="off"
        autoCorrect="off"
        className={cn("min-w-[1ch]", className)}
        inputMode="decimal"
        placeholder={placeholder ?? "0"}
        spellCheck="false"
        style={style}
        type="text"
        value={value}
        onBlur={onBlur}
        onChange={handleInputChange}
      />
    );
  },
);

TokenAmountInput.displayName = "TokenAmountInput";
