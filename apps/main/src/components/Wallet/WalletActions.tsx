import { useNavigate } from "react-router-dom";

import { useTonWallet } from "@arc/sdk";
import { IconButton } from "@arc/ui/icon-button";
import { AddIcon } from "@arc/ui/icons/add";
import { ArrowSwapHorizontalIcon } from "@arc/ui/icons/arrow-swap-horizontal";
import { ArrowUpIcon } from "@arc/ui/icons/arrow-up";
import { BankIcon } from "@arc/ui/icons/bank";

import { AppRoute } from "@/constants/routes";
import { StarsBalance } from "./StarsBalance";

export const WalletActions = () => {
  const navigate = useNavigate();
  const activeWallet = useTonWallet();

  return (
    <>
      <div className="bg-background-secondary flex justify-center rounded-2xl">
        <IconButton
          disabled={!activeWallet}
          icon={AddIcon}
          label="Add Crypto "
          onClick={() => navigate(AppRoute.deposit)}
        />
        <IconButton
          disabled={!activeWallet}
          icon={ArrowUpIcon}
          label="Send"
          onClick={() => navigate(AppRoute.send)}
        />
        <IconButton
          disabled
          icon={ArrowSwapHorizontalIcon}
          label="Swap"
          onClick={() => navigate(AppRoute.swap)}
        />
        <IconButton
          disabled={!activeWallet}
          icon={BankIcon}
          label="Bank"
          onClick={() => navigate(AppRoute.bank)}
        />
      </div>

      <StarsBalance balance={0} />
    </>
  );
};
