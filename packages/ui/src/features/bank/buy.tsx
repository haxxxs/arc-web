import { memo } from "react";

import { Trans, useTranslation } from "@arc/i18n";

import { InfoCircleIcon } from "@/assets/icons/info-circle";

import { BankBuySectionSkeleton } from "./components/bank-buy-section-skeleton";

interface BankBuyProps {
  sendAmount: string;
  sendAssetBalance: string;
  sendAssetPrice: string;
  sendAssetIcon: React.ReactNode;
  sendInput: React.ReactNode;
  sendAssetIsLoading: boolean;
  contactFee: string;
  blockchainFee: string;

  formattedTotalAmount?: string;

  formatCurrency: (value: number) => string;

  receiveAssetIcon: React.ReactNode;
  receiveInput: React.ReactNode;
  receiveAssetIsLoading: boolean;

  onClearClick: () => void;
  onHalfClick: () => void;
  onMaxClick: () => void;
  onDisclaimerClick: () => void;
}

export const Buy: React.FC<BankBuyProps> = memo(
  ({
    sendAssetBalance,
    sendAssetPrice,
    sendAssetIcon,
    sendInput,
    sendAmount,
    sendAssetIsLoading,
    contactFee,
    blockchainFee,

    formattedTotalAmount,

    formatCurrency,

    receiveAssetIcon,
    receiveInput,
    receiveAssetIsLoading,

    onClearClick,
    onHalfClick,
    onMaxClick,
    onDisclaimerClick,
  }) => {
    const { t } = useTranslation("bank");

    return (
      <>
        <h1 className="text-title-1 mb-4 mt-1 text-left font-medium">{t("BUY_BANK")}</h1>
        <div className="bg-separator -mx-4 h-[1px] shrink-0" />

        <div className="relative">
          {sendAssetIsLoading ? (
            <BankBuySectionSkeleton />
          ) : (
            <div className="my-4 flex flex-col gap-3">
              <div className="text-headline flex flex-row justify-between pt-3 font-medium">
                <div className="text-text">{t("SEND")}</div>
                <div className="text-text-secondary font-medium">
                  {t("BALANCE")}: {sendAssetBalance}
                </div>
              </div>

              <div className="text-headline flex flex-row justify-between">
                <div className="flex items-center gap-2 rounded-2xl bg-[#35A0E51F] px-3 py-2">
                  {sendAssetIcon}
                  <div className="text-headline text-text font-medium">TON</div>
                </div>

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
                    onClick={onHalfClick}
                  >
                    50%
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
                  <div className="text-text-secondary font-medium">{sendAssetPrice}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />

        {receiveAssetIsLoading ? (
          <BankBuySectionSkeleton />
        ) : (
          <div className="my-4 flex flex-col gap-3">
            <div className="text-headline flex flex-row justify-between pt-3 font-medium">
              <div className="text-text">{t("RECEIVE")}</div>
              <div className="text-text-secondary">1,5 TON = 1 BNK</div>
            </div>

            <div className="text-headline flex flex-row justify-start">
              <div className="flex items-center gap-2 rounded-2xl bg-[#35A0E51F] px-3 py-2">
                {receiveAssetIcon}
                <div className="text-headline text-text font-medium">BNK</div>
              </div>
            </div>
            <div className="flex flex-row items-end justify-start gap-2">{receiveInput}</div>
          </div>
        )}
        {Number(sendAmount) > 0 && (
          <>
            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />

            <div className="text-text-secondary mb-4 flex flex-row items-center justify-between pt-3 text-base">
              <div>{t("CONTRACT_FEE")}</div>
              <div className="font-medium">{contactFee} TON</div>
            </div>
            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            <div className="text-text-secondary mb-4 flex flex-row items-center justify-between pt-3 text-base">
              <div>{t("BLOCKCHAIN_FEE")}</div>
              <div className="font-medium">{blockchainFee} TON</div>
            </div>
            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            <div className="text-text-secondary mb-4 flex flex-row items-center justify-between pt-3 text-base">
              <div>{t("YOU_SEND")}</div>
              <div className="font-medium">{formattedTotalAmount} TON</div>
            </div>

            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
          </>
        )}
        {Number(sendAmount) === 0 && <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />}
        <div className="flex flex-row items-center justify-between gap-2 py-3">
          <div className="text-text-secondary text-base">
            <Trans
              components={{
                span: (
                  <button className="text-accent border-0 bg-transparent" type="button" onClick={onDisclaimerClick} />
                ),
              }}
              i18nKey="BUY_DISCLAIMER"
              ns="bank"
            />
          </div>

          <div>
            <InfoCircleIcon className="stroke-accent h-6 w-6" />
          </div>
        </div>
        <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
      </>
    );
  },
);

Buy.displayName = "Buy";
