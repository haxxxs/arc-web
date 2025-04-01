import { useMemo, useState } from "react";

import { useTonAddress } from "@tonconnect/ui-react";

import { useTranslation } from "@arc/i18n";
import { useBanksInfo } from "@arc/shared/api/architecton/useBanksInfo";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { cn } from "@arc/ui/cn";
import { Staking } from "@arc/ui/features/bank/staking";
import { PageLoader } from "@arc/ui/loader";
import { TokenAmountInput } from "@arc/ui/token-input";

import { ShowMainButton } from "@/components/MainButton";
import { useBankContracts } from "@/contracts";

export const BankStaking = () => {
  const { t } = useTranslation("bank");
  const { formatTokenValue, formatDate, formatFromNano } = useFormatter();

  const address = useTonAddress();

  const { isLoading, stakedAmount, calculatedAmount, stakedTime, stake, unstake, claim } = useBankContracts(address);
  const { data: banksInfo, isPending } = useBanksInfo({ walletAddress: address });

  const [inputValue, setInputValue] = useState<string>("");

  const stakeAll = () => {
    setInputValue(banksInfo?.bnkAmount?.toString() || "0");
  };

  const onChange = (value: string) => {
    let newValue = value.trim();

    const numericValue = parseInt(newValue, 10);

    if (newValue.startsWith(".")) {
      newValue = "0" + newValue;
    }

    if (numericValue > 3000000) {
      setInputValue("3000000");
    } else {
      setInputValue(newValue);
    }
  };

  const isEnoughBalance = parseFloat(inputValue) <= (banksInfo?.bnkAmount || 3000000);

  const isValidInput =
    inputValue !== "" && !Number.isNaN(parseFloat(inputValue)) && parseFloat(inputValue) > 0 && isEnoughBalance;

  const rewards = useMemo(() => {
    let parameter = 0;
    const numericValue = parseFloat(inputValue);
    if (numericValue <= 0 || Number.isNaN(numericValue) || inputValue === "") {
      return parameter;
    }
    if (numericValue < 10) {
      parameter = 0.001;
    } else if (numericValue < 100) {
      parameter = 0.011;
    } else if (numericValue < 1000) {
      parameter = 0.22;
    } else if (numericValue < 10000) {
      parameter = 2.5;
    } else {
      parameter = 3;
    }

    return parameter;
  }, [inputValue]);

  const availableToClaim = useMemo(() => {
    const parsedAmount = formatFromNano(calculatedAmount, 9);

    if (typeof parsedAmount === "string") {
      return parsedAmount.toString();
    }

    if (calculatedAmount && calculatedAmount < 1) {
      return formatTokenValue(parsedAmount);
    }

    return parsedAmount.toString();
  }, [formatFromNano, formatTokenValue, calculatedAmount]);

  const isUnstakeMode = stakedAmount ? stakedAmount > 0 : false;

  if (isPending || isLoading) return <PageLoader />;

  return (
    <ShowMainButton
      disabled={isUnstakeMode ? false : !isValidInput}
      title={isUnstakeMode ? t("UNSTAKE") : t("STAKE")}
      onClick={() => (isUnstakeMode ? unstake() : stake(BigInt(inputValue)))}
    >
      <Staking
        availableBalance={formatTokenValue(banksInfo?.bnkAmount)}
        availableToClaim={availableToClaim}
        depositAmount={formatFromNano(stakedAmount, 0).toString()}
        lastActionDate={formatDate(new Date(Number(stakedTime) * 1000))}
        rewards={rewards.toString()}
        showHistoryBlock={isUnstakeMode}
        showStakingBlock={!!banksInfo?.canStake && !isUnstakeMode}
        onClaimReward={() => claim()}
        onStakeAll={() => stakeAll()}
      >
        <TokenAmountInput
          className={cn("text-text placeholder:text-text-secondary bg-transparent font-medium outline-none", {
            "text-negative caret-text": !isEnoughBalance,
          })}
          decimals={0}
          value={inputValue}
          onChange={(value) => onChange(value)}
        />
      </Staking>
    </ShowMainButton>
  );
};
