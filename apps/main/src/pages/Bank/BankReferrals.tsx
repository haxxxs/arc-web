import { useEffect } from "react";
import toast from "react-hot-toast";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai/react";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useBanksInfo } from "@arc/shared/api/architecton/useBanksInfo";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { Referrals } from "@arc/ui/features/bank/referrals";

import { showMenuAtom } from "@/atoms/ui";

export const BankReferrals: React.FC = () => {
  const { t } = useTranslation("bank");

  const { formatTokenValue } = useFormatter();
  const activeWallet = useTonWallet();

  const showMenu = useSetAtom(showMenuAtom);

  const { data: banksInfo } = useBanksInfo({ walletAddress: activeWallet?.address });

  const refLink = `https://t.me/architec_ton_bot/wallet?startapp=ref=${activeWallet?.address}`;

  const handleCopyRefLink = () => {
    if (!refLink) return;
    hapticFeedback.impactOccurred("light");
    try {
      const textarea = document.createElement("textarea");
      textarea.value = refLink;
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

  return (
    <Referrals
      referralsCount={formatTokenValue(banksInfo?.bankReferrals?.referralsCount)}
      referralsPurchaseCount={formatTokenValue(banksInfo?.bankReferrals?.referralsPurchaseCount)}
      refLink={refLink}
      reward={formatTokenValue(banksInfo?.bankReferrals?.reward)}
      onCopy={handleCopyRefLink}
    />
  );
};
