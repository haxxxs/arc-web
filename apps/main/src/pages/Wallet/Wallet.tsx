import type { FC } from "react";

import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { AddSquareIcon } from "@arc/ui/icons/add-square";
import { ArrowRightIcon } from "@arc/ui/icons/arrow-right";
import { KeySquareIcon } from "@arc/ui/icons/key-square";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { WalletActions } from "@/components/Wallet/WalletActions";
import { WalletAssets } from "@/components/Wallet/WalletAssets";
import { WalletControls } from "@/components/Wallet/WalletControls";
import { WalletHistory } from "@/components/Wallet/WalletHistory";
import { StarsBalance } from "@/components/Wallet/StarsBalance";
import { AppRoute } from "@/constants/routes";

export const Wallet: FC = () => {
  const { t } = useTranslation("wallet");
  const activeWallet = useTonWallet();
  const navigate = useNavigate();

  if (!activeWallet)
    return (
      <div className="bg-background pb-4">
        <WalletControls />
        <WalletActions />
        <StarsBalance />
        <List withGap>
          <ListItem
            className="px-5 py-4"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">{t("IMPORT.CREATE_DESCRIPTION")}</div>
            }
            leftIcon={<AddSquareIcon className="stroke-accent fill-none" />}
            leftTopText={<div className="mt-0.5 text-base">{t("IMPORT.CREATE_TITLE")}</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => navigate(`${AppRoute.import}?mode=secret-key`)}
          />
          <ListItem
            className="px-5 py-4"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">{t("IMPORT.EXISTING_DESCRIPTION")}</div>
            }
            leftIcon={<KeySquareIcon className="stroke-accent fill-none" />}
            leftTopText={<div className="mt-0.5 text-base">{t("IMPORT.EXISTING_TITLE")}</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => navigate(`${AppRoute.import}?mode=existing`)}
          />
        </List>
      </div>
    );

  return (
    <div className="bg-background pb-4">
      <WalletControls walletAddress={activeWallet?.address} walletName={activeWallet?.walletName} />
      <WalletActions />
      <StarsBalance />
      <WalletAssets address={activeWallet?.address} />
      <WalletHistory />
    </div>
  );
};
