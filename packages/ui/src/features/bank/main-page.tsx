import { useTranslation } from "@arc/i18n";

import { BankIcon } from "@/assets/icons/bank";
import { BuyCryptoIcon } from "@/assets/icons/buy-crypto";
import { PeopleIcon } from "@/assets/icons/people";
import { TaskSquareIcon } from "@/assets/icons/task-square";
import { BankButton } from "@/features/bank/components/bank-button";
import { BankHeader } from "@/features/bank/components/bank-header";
import { BankReferralCounter } from "@/features/bank/components/bank-referal-counter";
import { TileBlock } from "@/features/bank/components/tile-block";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";

import { BankMainSkeleton } from "./components/bank-main-skeleton";

interface HistoryItem {
  date: string;
  type: string;
  utime: number;
  addressFrom: string;
  addressTo: string;
  status: boolean;
  value: number;
  symbol: string;
  comment: string;
}

interface BankPageProps {
  isLoading: boolean;

  arcAmount: string;
  banksAmount: string;
  walletAddress: string;

  holdersAmount: string;
  availableBnkAnount: string;
  banksPercent: number;

  referralsAmount: string;

  history: HistoryItem[];
  stakingLabel: string;

  headerBgPic: string;
  isHideBuyButton: boolean;

  hideMint?: boolean;
  hideQuests?: boolean;

  onStakeClick: () => void;
  onReferralsClick: () => void;
  onTasksClick: () => void;
  onBuyClick: () => void;
  onCopyAddress: () => void;
}

export const BankMainPage = ({
  isLoading,

  arcAmount,
  banksAmount,
  walletAddress,

  holdersAmount,
  availableBnkAnount,
  banksPercent,

  referralsAmount,

  history,
  stakingLabel,

  headerBgPic,
  isHideBuyButton,

  hideMint = false,
  hideQuests = false,

  onStakeClick,
  onReferralsClick,
  onTasksClick,
  onBuyClick,
  onCopyAddress,
}: BankPageProps) => {
  const { t } = useTranslation("bank");

  return isLoading ? (
    <BankMainSkeleton />
  ) : (
    <section className="pb-4">
      <BankHeader
        arcAmount={arcAmount}
        banksAmount={banksAmount}
        bgPic={headerBgPic}
        isHideBuyButton={isHideBuyButton}
        walletAddress={walletAddress}
        onClick={onBuyClick}
        onCopyAddress={onCopyAddress}
      />

      <div
        className={cn("grid w-full grid-cols-2 grid-rows-[7rem,12rem] gap-3", {
          "grid-rows-[12rem]": !!hideMint && !!hideQuests,
        })}
      >
        <TileBlock title={t("STAKING")}>
          <BankButton
            className="mt-3 px-6 py-2"
            icon={<BuyCryptoIcon className="shrink-0 fill-none" />}
            label={stakingLabel}
            onClick={onStakeClick}
          />
        </TileBlock>

        {!hideQuests && (
          <TileBlock className="opacity-50" title={t("QUESTS")}>
            <BankButton
              className="mt-3 px-6 py-2"
              icon={<TaskSquareIcon className="fill-none" />}
              label={t("TASKS")}
              onClick={onTasksClick}
            />
          </TileBlock>
        )}

        <TileBlock className="flex flex-col pb-3" title={t("REFERRALS")}>
          <BankReferralCounter count={referralsAmount} icon={<PeopleIcon className="fill-none" />} />

          <button
            className="text-accent -mx-4 mt-auto justify-center border-t border-t-black/5 pt-3 text-center text-base font-medium dark:border-t-white/5"
            type="button"
            onClick={onReferralsClick}
          >
            {t("SEE_ALL")}
          </button>
        </TileBlock>

        {!hideMint && (
          <TileBlock title={t("MINTING")}>
            {!banksPercent ? (
              <div className="text-text-secondary text-headline py-3">{t("ERRORS.CANT_FETCH")}</div>
            ) : (
              <div className="mt-2.5 grid h-3/4 grid-cols-[0.6fr,1fr] gap-2 overflow-hidden">
                <div className="border-accent flex h-full shrink-0 items-end overflow-hidden rounded-xl border-2">
                  <div
                    className="-px-1 -pb-1 bg-accent flex w-full items-center justify-center text-center text-white transition duration-500"
                    style={{ height: `${banksPercent + 2}%` }}
                  >
                    {banksPercent}%
                  </div>
                </div>
                <div className="flex flex-col justify-between">
                  <div className="text-subhead flex flex-col p-1">
                    <div className="font-medium">{t("BANKERS")}</div>
                    <div className="text-text-secondary">{holdersAmount}</div>
                  </div>
                  <div className="text-subhead flex flex-col p-1">
                    <div className="font-medium">{t("FREE_BANKS")}</div>
                    <div className="text-accent">{availableBnkAnount}</div>
                  </div>
                </div>
              </div>
            )}
          </TileBlock>
        )}
      </div>

      <div className="bg-background-secondary -px-0.5 mt-3 flex flex-col rounded-2xl pb-2 pt-4">
        <div className="text-title-2 mb-2 ml-4 w-full text-left font-medium">{t("HISTORY")}</div>
        {history.length ? (
          <List>
            {history.map((historyItem) => (
              <ListItem
                key={historyItem.utime + historyItem.type}
                className="bg-transparent"
                fullWidth
                leftBottomText={historyItem.date}
                leftIcon={<BankIcon className="bg-background stroke-accent h-12 w-12 rounded-xl fill-none p-2" />}
                leftTopText={<div className="text-text text-base capitalize">{historyItem.type}</div>}
                rightTopText={
                  <div className="text-headline">
                    {historyItem.value ?? ""} {historyItem.symbol}
                  </div>
                }
                withSeparator
              />
            ))}
          </List>
        ) : (
          <div className="text-text-secondary mb-2 ml-4">{t("EMPTY_TRANSACTION_HISTORY")}</div>
        )}
      </div>
    </section>
  );
};
