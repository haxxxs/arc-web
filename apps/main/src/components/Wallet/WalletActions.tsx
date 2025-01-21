import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { IconButton } from "@arc/ui/icon-button";
import { AddIcon } from "@arc/ui/icons/add";
import { ArrowSwapHorizontalIcon } from "@arc/ui/icons/arrow-swap-horizontal";
import { ArrowUpIcon } from "@arc/ui/icons/arrow-up";
import { BankIcon } from "@arc/ui/icons/bank";

import { AppRoute } from "@/constants/routes";

export const WalletActions = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const activeWallet = useTonWallet();

  return (
    <div className="bg-background-secondary flex justify-center rounded-2xl">
      <IconButton
        disabled={!activeWallet}
        icon={AddIcon}
        label={t("ACTIONS.ADD")}
        onClick={() => navigate(AppRoute.deposit)}
      />
      <IconButton
        disabled={!activeWallet}
        icon={ArrowUpIcon}
        label={t("ACTIONS.SEND")}
        onClick={() => navigate(AppRoute.send)}
      />
      <IconButton
        disabled={!activeWallet}
        icon={ArrowSwapHorizontalIcon}
        label={t("ACTIONS.SWAP")}
        onClick={() => navigate(AppRoute.swap)}
      />
      <IconButton
        disabled={!activeWallet}
        icon={BankIcon}
        label={t("ACTIONS.BANK")}
        onClick={() => navigate(AppRoute.bank)}
      />
    </div>
  );
};
