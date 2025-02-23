import toast from "react-hot-toast";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useTonAddress } from "@tonconnect/ui-react";

import { useTranslation } from "@arc/i18n";
import { useBanksInfo } from "@arc/shared/api/architecton/useBanksInfo";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { Referrals } from "@arc/ui/features/bank/referrals";

export const BankReferrals: React.FC = () => {
  const { t } = useTranslation("bank");

  const { formatTokenValue } = useFormatter();
  const address = useTonAddress();

  const { data: banksInfo } = useBanksInfo({ walletAddress: address });

  const refLink = `https://t.me/architec_ton_bot/banking?startapp=ref=${address}`;

  const handleCopyRefLink = () => {
    hapticFeedback.impactOccurred("light");
    const promise = navigator.clipboard.writeText(refLink);
    toast.promise(promise, {
      loading: t("UI.COPYING"),
      success: t("UI.SUCCESSFULLY_COPIED"),
      error: t("UI.FAILED_TO_COPY"),
    });
  };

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
