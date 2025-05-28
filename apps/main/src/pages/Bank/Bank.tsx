import React, { useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai/react";

import { useTranslation } from "@arc/i18n";
import { trimAddress, useTonWallet } from "@arc/sdk";
import { useBanksInfo } from "@arc/shared/api/architecton/useBanksInfo";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { BankMainPage } from "@arc/ui/features/bank/main-page";

import { useBankContracts } from "@/api/contracts";
import { showMenuAtom } from "@/atoms/ui";
import { BankRoute } from "@/constants/routes";

const BNK_DECIMALS = 0;
const ARC_DECIMALS = 9;
const headerBgPic = "/images/balance-bg.svg";

export const Bank: React.FC = () => {
  const { t } = useTranslation("bank");
  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatDate, formatTokenValue, formatFromNano } = useFormatter();

  const { isLoading, stakedAmount, calculatedAmount } = useBankContracts(activeWallet?.address);

  const { data: banksInfo, isPending } = useBanksInfo({ walletAddress: activeWallet?.address });

  const formattedHistory = useMemo(() => {
    if (!banksInfo?.history) return [];

    return banksInfo?.history.map((item) => ({
      ...item,
      date: formatDate(new Date(item.utime * 1000)),
    }));
  }, [banksInfo?.history, formatDate]);

  const handleCopyAddress = () => {
    if (!activeWallet) return;
    hapticFeedback.impactOccurred("light");
    try {
      const textarea = document.createElement("textarea");
      textarea.value = activeWallet.address;
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("UI.SUCCESSFULLY_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  };

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalArcAmount = useMemo(() => {
    const inStakingAmount = calculatedAmount ? formatFromNano(calculatedAmount, ARC_DECIMALS) : 0;

    if (typeof inStakingAmount !== "number") return "0";

    const jettonAmount = banksInfo?.arcAmount || 0;

    const sum = inStakingAmount + jettonAmount;

    return formatTokenValue(sum);
  }, [calculatedAmount, banksInfo?.arcAmount, formatFromNano, formatTokenValue]);

  const totalBanksAmount = useMemo(() => {
    const inStakingAmount = stakedAmount ? formatFromNano(stakedAmount, BNK_DECIMALS) : 0;

    if (typeof inStakingAmount !== "number") return "0";

    const jettonAmount = banksInfo?.bnkAmount || 0;

    const sum = inStakingAmount + jettonAmount;

    return formatTokenValue(sum);
  }, [banksInfo?.bnkAmount, formatFromNano, formatTokenValue, stakedAmount]);

  const banksPercent = useMemo(() => {
    if (!banksInfo) return 0;

    return Math.floor(((banksInfo.totalBanks - banksInfo.freeBanks) / banksInfo.totalBanks) * 100);
  }, [banksInfo]);

  const isUnstakeMode = stakedAmount ? stakedAmount > 0 : false;

  return (
    <BankMainPage
      arcAmount={totalArcAmount}
      availableBnkAnount={formatTokenValue(banksInfo?.freeBanks)}
      banksAmount={totalBanksAmount}
      banksPercent={banksPercent}
      headerBgPic={headerBgPic}
      history={formattedHistory}
      holdersAmount={formatTokenValue(banksInfo?.bankers)}
      isHideBuyButton={false}
      isLoading={isPending || isLoading}
      referralsAmount={formatTokenValue(banksInfo?.referrals)}
      stakingLabel={isUnstakeMode ? t("UNSTAKE") : t("STAKE")}
      walletAddress={trimAddress(activeWallet?.address)}
      //
      onBuyClick={() => navigate(BankRoute.buy)}
      onCopyAddress={handleCopyAddress}
      onReferralsClick={() => navigate(BankRoute.referrals)}
      onStakeClick={() => navigate(BankRoute.stake)}
      onTasksClick={() => toast.error(t("ERRORS.COMING_SOON"), { icon: "🚧" })}
    />
  );
};
