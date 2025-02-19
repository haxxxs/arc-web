import type { VoteTransactionResponse } from "@arc/shared/api/catalog/useVoteTransactionMutation";

import { memo, useEffect, useMemo, useState } from "react";

import { hapticFeedback } from "@telegram-apps/sdk-react";

import { useTonWallet } from "@arc/sdk";
import { useVoteTransactionMutation } from "@arc/shared/api/catalog/useVoteTransactionMutation";
import { ARC_JETTON_ADDRESS } from "@arc/shared/constants/tokens";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { Drawer } from "@arc/ui/drawer";

import { ShowMainButton } from "../MainButton";
import { ConfirmVote } from "./ConfirmVote";
import { SetupVote } from "./SetupVote";

interface VoteModalProps {
  appId: string;
  appTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tx: VoteTransactionResponse) => void;
}

export const VoteModal = memo(({ appId, appTitle, isOpen, onClose, onConfirm }: VoteModalProps) => {
  const activeWallet = useTonWallet();
  const { mutateAsync: generateVoteTransaction, isPending } = useVoteTransactionMutation();
  const { formatFromNano, formatTokenValue } = useFormatter();

  const [isConfirming, setIsConfirming] = useState(false);
  const [amount, setAmount] = useState("0");
  const arcBalanceInNano = useAssetBalance({ assetAddress: ARC_JETTON_ADDRESS, walletAddress: activeWallet?.address });

  const arcBalance = useMemo(() => {
    const formattedBalance = Number(formatFromNano(arcBalanceInNano, 9));

    return Number.isNaN(formattedBalance) ? 0 : formattedBalance;
  }, [arcBalanceInNano, formatFromNano]);

  const handleMinusClick = () => {
    if (Number(amount) <= 0) return;
    hapticFeedback.impactOccurred("medium");
    setAmount((prev) => String(Number(prev) - 1));
  };

  const handlePlusClick = () => {
    hapticFeedback.impactOccurred("medium");
    setAmount((prev) => String(Number(prev) + 1));
  };

  const openConfirmation = () => {
    hapticFeedback.impactOccurred("medium");
    setIsConfirming(true);
  };

  const handleConfirm = async () => {
    const tx = await generateVoteTransaction({ appId, amount });
    onConfirm(tx);
  };

  useEffect(() => {
    if (!isOpen) {
      setAmount("0");
      setIsConfirming(false);
    }
  }, [isOpen]);

  return (
    <ShowMainButton
      disabled={Number(amount) <= 0 || Number(amount) > arcBalance}
      hidden={!isOpen || arcBalance === 0}
      loading={isPending}
      title={isConfirming ? "Confirm" : `Vote ~ ${formatTokenValue(Number(amount))} ARC`}
      onClick={isConfirming ? handleConfirm : openConfirmation}
    >
      <Drawer height="xl" isOpen={isOpen} onClose={onClose}>
        <div className="bg-background flex h-full flex-col items-center justify-center p-4 pb-16">
          <div className="bg-background-secondary mb-6 flex h-32 w-32 shrink-0 items-center justify-center rounded-full text-[60px]">
            🗳️
          </div>
          {isConfirming ? (
            <ConfirmVote amount={amount} appTitle={appTitle} tokenAmount={`${formatTokenValue(Number(amount))} ARC`} />
          ) : (
            <SetupVote
              amount={amount}
              appTitle={appTitle}
              arcBalance={arcBalance}
              onChangeAmount={setAmount}
              onMinusClick={handleMinusClick}
              onPlusClick={handlePlusClick}
            />
          )}
        </div>
      </Drawer>
    </ShowMainButton>
  );
});

VoteModal.displayName = "VoteModal";
