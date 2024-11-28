import { useEffect } from "react";
import toast from "react-hot-toast";

import { useHapticFeedback } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai/react";

import { useTonWallet } from "@arc/sdk";
import { Referrals } from "@arc/ui/features/bank/referrals";

import { useBanksInfo } from "@/api/architecton/useBanksInfo";
import { showMenuAtom } from "@/atoms/ui";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const BankReferrals: React.FC = () => {
  const haptic = useHapticFeedback();

  const { formatTokenValue } = useFormatter();
  const activeWallet = useTonWallet();

  const showMenu = useSetAtom(showMenuAtom);

  const { data: banksInfo } = useBanksInfo();

  const refLink = `https://t.me/architec_ton_bot/v2dev?startapp=ref=${activeWallet?.address}`;

  const handleCopyRefLink = () => {
    haptic.impactOccurred("light");
    const promise = navigator.clipboard.writeText(refLink);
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
