import type { FC } from "react";

import { useTranslation } from "@arc/i18n";

import { BankIcon } from "@/assets/icons/bank";
import { CopyIcon } from "@/assets/icons/copy";
import { BankButton } from "@/features/bank/components/bank-button";

interface BankHeaderProps {
  arcAmount: string;
  banksAmount: string;
  walletAddress: string;
  bgPic: string;
  isHideBuyButton: boolean;

  onClick: () => void;
  onCopyAddress: () => void;
}

export const BankHeader: FC<BankHeaderProps> = ({
  arcAmount,
  banksAmount,
  walletAddress,
  bgPic,
  isHideBuyButton,

  onClick,
  onCopyAddress,
}) => {
  const { t } = useTranslation("bank");

  return (
    <div className={`bg-background-secondary mb-3 flex flex-col rounded-2xl bg-[url('${bgPic}')] px-4 pb-6 pt-8`}>
      <div className="text-title-2 mb-2 text-left font-medium">
        <span className="text-accent">Bank</span> Architec.TON
      </div>

      <div className="mb-4 flex flex-row text-left">
        <div className="text-title-1 pr-3 font-medium">{arcAmount} ARС</div>
        <div className="text-accent text-subhead mt-2 font-medium">({banksAmount} BNK)</div>
      </div>

      {!isHideBuyButton && (
        <BankButton
          className="w-min px-12 py-2"
          icon={<BankIcon className="fill-none" />}
          label={t("UI.BUY")}
          onClick={onClick}
        />
      )}

      {!!walletAddress && (
        <div
          className="mt-6 flex w-min items-center"
          role="button"
          tabIndex={0}
          onClick={onCopyAddress}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onCopyAddress();
            }
          }}
        >
          <span className="text-text-secondary text-caption-3 whitespace-nowrap font-medium">
            {t("WALLET_ADDRESS")}: {walletAddress}
          </span>
          <CopyIcon bold className="stroke-text-secondary ml-1 h-3 w-3 fill-none" />
        </div>
      )}
    </div>
  );
};
