import React, { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { useBanksInfo } from "@arc/shared/api/architecton/useBanksInfo";
import { ARC_JETTON_ADDRESS, BNK_JETTON_ADDRESS } from "@arc/shared/constants/tokens";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { BankMainPage } from "@arc/ui/features/bank/main-page";
import { LogoutIcon } from "@arc/ui/icons/logout";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { BankRoute } from "@/constants/routes";
import { useBankContracts } from "@/contracts";

const BNK_DECIMALS = 0;
const ARC_DECIMALS = 9;
const headerBgPic = "/images/balance-bg.svg";

export const Bank: React.FC = () => {
  const { t } = useTranslation("bank");
  const navigate = useNavigate();
  const address = useTonAddress();
  const [tc] = useTonConnectUI();

  const { formatDate, formatTokenValue, formatFromNano } = useFormatter();

  const { isLoading: isContractsDataLoading, stakedAmount, calculatedAmount } = useBankContracts(address);

  const bnkBalance = useAssetBalance({ assetAddress: BNK_JETTON_ADDRESS, walletAddress: address });
  const arcBalance = useAssetBalance({ assetAddress: ARC_JETTON_ADDRESS, walletAddress: address });

  const { data: banksInfo, isLoading: isBanksInfoLoading } = useBanksInfo({ walletAddress: address, hideToast: true });

  const formattedHistory = useMemo(() => {
    if (!banksInfo?.history) return [];

    return banksInfo?.history.map((item) => ({
      ...item,
      date: formatDate(new Date(item.utime * 1000)),
    }));
  }, [banksInfo?.history, formatDate]);

  const handleCopyAddress = () => {
    if (!address) return;
    try {
      hapticFeedback.impactOccurred("light");
      const textarea = document.createElement("textarea");
      textarea.value = address;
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

  const totalArcAmount = useMemo(() => {
    if (!address) return "0";
    const inStakingAmount = calculatedAmount ? formatFromNano(calculatedAmount, ARC_DECIMALS) : 0;

    if (typeof inStakingAmount !== "number") return "0";

    const jettonAmount = formatFromNano(arcBalance, ARC_DECIMALS);
    const numericJettonAmount = jettonAmount === "N/A" ? 0 : Number(jettonAmount);

    const sum = inStakingAmount + numericJettonAmount;

    return formatTokenValue(sum);
  }, [address, calculatedAmount, formatFromNano, formatTokenValue, arcBalance]);

  const totalBanksAmount = useMemo(() => {
    if (!address) return "0";
    const inStakingAmount = stakedAmount ? formatFromNano(stakedAmount, BNK_DECIMALS) : 0;

    if (typeof inStakingAmount !== "number") return "0";

    const jettonAmount = formatFromNano(bnkBalance, BNK_DECIMALS);
    const numericJettonAmount = jettonAmount === "N/A" ? 0 : Number(jettonAmount);

    const sum = inStakingAmount + numericJettonAmount;

    return formatTokenValue(sum);
  }, [address, bnkBalance, formatFromNano, formatTokenValue, stakedAmount]);

  const banksPercent = useMemo(() => {
    if (!banksInfo) return 0;

    return Math.floor(((banksInfo.totalBanks - banksInfo.freeBanks) / banksInfo.totalBanks) * 100);
  }, [banksInfo]);

  const isUnstakeMode = stakedAmount ? stakedAmount > 0 : false;

  const handleStakeClick = () => {
    if (!address) {
      tc.openModal();
      return;
    }

    navigate(BankRoute.stake);
  };

  const handleReferralsClick = () => {
    if (!address) {
      tc.openModal();
      return;
    }

    navigate(BankRoute.referrals);
  };

  const isLoading = isContractsDataLoading || (!!address && isBanksInfoLoading);

  return (
    <>
      <BankMainPage
        arcAmount={totalArcAmount}
        availableBnkAnount={formatTokenValue(banksInfo?.freeBanks)}
        banksAmount={totalBanksAmount}
        banksPercent={banksPercent}
        headerBgPic={headerBgPic}
        hideMint
        hideQuests
        history={formattedHistory}
        holdersAmount={formatTokenValue(banksInfo?.bankers)}
        isHideBuyButton={false}
        isLoading={isLoading}
        referralsAmount={formatTokenValue(banksInfo?.referrals)}
        stakingLabel={isUnstakeMode ? t("UNSTAKE") : t("STAKE")}
        walletAddress={trimAddress(address)}
        //
        onBuyClick={() => navigate(BankRoute.buy)}
        onCopyAddress={handleCopyAddress}
        onReferralsClick={handleReferralsClick}
        onStakeClick={handleStakeClick}
        onTasksClick={() => toast.error(t("ERRORS.COMING_SOON"), { icon: "🚧" })}
      />

      <List className="-mt-1" withGap>
        {!isLoading && !!address && (
          <ListItem
            className="mb-4"
            leftIcon={<LogoutIcon className="stroke-negative fill-none" />}
            leftTopText={t("LOGOUT")}
            onClick={() => {
              tc.disconnect();
            }}
          />
        )}

        {!isLoading && !address && (
          <ListItem
            className="mb-4"
            leftTopText={t("CONNECT_WALLET")}
            rightIcon={<LogoutIcon className="stroke-accent rotate-180 fill-none" />}
            onClick={() => {
              tc.openModal();
            }}
          />
        )}
      </List>
    </>
  );
};
