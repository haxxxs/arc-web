import React, { useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useHapticFeedback, useLaunchParams } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai/react";

import { trimAddress, useTonWallet } from "@arc/sdk";
import { BankMainPage } from "@arc/ui/features/bank/main-page";

import { useBanksInfo } from "@/api/architecton/useBanksInfo";
import { useBankContracts } from "@/api/contracts";
import { showMenuAtom } from "@/atoms/ui";
import { PageLoader } from "@/components/Loader";
import { BankRoute } from "@/constants/routes";
import { useFormatter } from "@/utils/hooks/useFormatter";

const BNK_DECIMALS = 0;
const ARC_DECIMALS = 9;

export const Bank: React.FC = () => {
  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const showMenu = useSetAtom(showMenuAtom);
  const lp = useLaunchParams();
  const haptic = useHapticFeedback();
  const { formatDate, formatTokenValue, formatFromNano } = useFormatter();
  const headerBgPic = "/images/balance-bg.svg";

  const { stakedAmount, calculatedAmount } = useBankContracts(activeWallet?.address);

  const { data: banksInfo, isPending } = useBanksInfo();

  const formattedHistory = useMemo(() => {
    if (!banksInfo?.history) return [];

    return banksInfo?.history.map((item) => ({
      ...item,
      date: formatDate(new Date(item.utime * 1000)),
    }));
  }, [banksInfo?.history, formatDate]);

  const handleCopyAddress = () => {
    if (!activeWallet) return;

    haptic.impactOccurred("light");
    const promise = navigator.clipboard.writeText(activeWallet.address);
    toast.promise(promise, {
      loading: "Copying...",
      success: "Successfully copied!",
      error: "Failed to copy",
    });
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

  if (isPending) return <PageLoader />;

  return (
    <BankMainPage
      arcAmount={totalArcAmount}
      availableBnkAnount={formatTokenValue(banksInfo?.freeBanks)}
      banksAmount={totalBanksAmount}
      banksPercent={banksPercent}
      headerBgPic={headerBgPic}
      history={formattedHistory}
      holdersAmount={formatTokenValue(banksInfo?.bankers)}
      isHideBuyButton={lp.platform === "ios" || lp.platform === "macos"}
      referralsAmount={formatTokenValue(banksInfo?.referrals)}
      stakingLabel={isUnstakeMode ? "Unstake" : "Stake"}
      walletAddress={trimAddress(activeWallet?.address)}
      //
      onBuyClick={() => navigate(BankRoute.buy)}
      onCopyAddress={handleCopyAddress}
      onReferralsClick={() => navigate(BankRoute.referrals)}
      onStakeClick={() => navigate(BankRoute.stake)}
      onTasksClick={() => toast.error("Coming soon", { icon: "🚧" })}
    />
  );
};
