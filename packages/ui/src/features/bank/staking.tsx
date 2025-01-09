import React from "react";

import { useTranslation } from "@arc/i18n";

import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";

interface BankStakingMainProps {
  showHistoryBlock: boolean;
  showStakingBlock: boolean;

  availableBalance: string;
  rewards: string;
  lastActionDate: string;
  depositAmount: string;
  availableToClaim: string;

  onStakeAll: () => void;
  onClaimReward: () => void;

  children: React.ReactElement;
}

export const Staking = ({
  showHistoryBlock,
  showStakingBlock,

  availableBalance,
  rewards,
  lastActionDate,
  depositAmount,
  availableToClaim,

  children,
  onStakeAll,
  onClaimReward,
}: BankStakingMainProps) => {
  const { t } = useTranslation("bank");

  return (
    <>
      <h1 className="text-title-1 mb-4 mt-1 text-left font-medium">{t("STAKING")}</h1>
      <div className="bg-separator -mx-4 h-0.5 shrink-0" />

      {showStakingBlock && (
        <div>
          <div className="grid grid-cols-[0.7fr,0.3fr] py-8">
            <div className="flex max-w-full flex-row gap-3">
              {children}
              <div className="text-text-secondary text-headline mb-1.5 mt-auto font-medium">BANK</div>
            </div>
            <div className="ml-auto mt-auto">
              <button
                className="border-accent flex items-center justify-center rounded-2xl border-2 px-4 py-1"
                type="button"
                onClick={onStakeAll}
              >
                <p className="text-headline text-accent font-medium">{t("STAKE_ALL")}</p>
              </button>
            </div>
          </div>

          <List>
            <ListItem leftTopText={t("AVAILABLE_BALANCE")} rightTopText={`${availableBalance} BNK`} withSeparator />
            <ListItem leftTopText={t("MIN_DEPOSIT")} rightTopText="1 BNK" withSeparator />
            <ListItem leftTopText={t("YOUR_REWARDS")} rightTopText={`${rewards} ARC `} withSeparator />
          </List>
        </div>
      )}

      {showHistoryBlock && (
        <div>
          <div className="flex flex-row justify-between pb-3 pt-4">
            <div className="text-title-1 text-left font-medium">{t("HISTORY")}</div>
          </div>
          <List expandText={t("CLAIM")} onExpand={onClaimReward}>
            <ListItem leftTopText={t("LAST_ACTION")} rightTopText={lastActionDate} withSeparator />
            <ListItem leftTopText={t("DEPOSIT")} rightTopText={`${depositAmount} BNK`} withSeparator />
            <ListItem leftTopText={t("YOUR_REWARDS")} rightTopText={`${availableToClaim} ARC`} withSeparator />
          </List>
        </div>
      )}
    </>
  );
};
