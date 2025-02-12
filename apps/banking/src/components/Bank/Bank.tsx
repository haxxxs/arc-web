import React, { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { BankMainPage } from "@arc/ui/features/bank/main-page";
import { LogoutIcon } from "@arc/ui/icons/logout";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { useBanksInfo } from "@/api/architecton/useBanksInfo";
import { useBankContracts } from "@/api/contracts";
import { BankRoute } from "@/constants/routes";
import { useFormatter } from "@/utils/hooks/useFormatter";

const BNK_DECIMALS = 0;
const ARC_DECIMALS = 9;
const headerBgPic = "/images/balance-bg.svg";

export const Bank: React.FC = () => {
  const { t } = useTranslation("bank");
  const navigate = useNavigate();
  const address = useTonAddress();
  const [tc] = useTonConnectUI();

  const { formatDate, formatTokenValue, formatFromNano } = useFormatter();

  const { isLoading, stakedAmount, calculatedAmount } = useBankContracts(address);

  const { data: banksInfo, isPending } = useBanksInfo();

  const formattedHistory = useMemo(() => {
    if (!banksInfo?.history) return [];

    return banksInfo?.history.map((item) => ({
      ...item,
      date: formatDate(new Date(item.utime * 1000)),
    }));
  }, [banksInfo?.history, formatDate]);

  const handleCopyAddress = () => {
    if (!address) return;

    hapticFeedback.impactOccurred("light");
    const promise = navigator.clipboard.writeText(address);
    toast.promise(promise, {
      loading: t("UI.COPYING"),
      success: t("UI.SUCCESSFULLY_COPIED"),
      error: t("UI.FAILED_TO_COPY"),
    });
  };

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
    <>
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
        walletAddress={trimAddress(address)}
        //
        onBuyClick={() => navigate(BankRoute.buy)}
        onCopyAddress={handleCopyAddress}
        onReferralsClick={() => navigate(BankRoute.referrals)}
        onStakeClick={() => navigate(BankRoute.stake)}
        onTasksClick={() => toast.error(t("ERRORS.COMING_SOON"), { icon: "🚧" })}
      />

      {!isPending && !isLoading && (
        <List>
          <ListItem
            leftIcon={<LogoutIcon className="stroke-negative fill-none" />}
            leftTopText="Logout"
            onClick={() => {
              tc.disconnect();
            }}
          />
        </List>
      )}
    </>
  );
};
