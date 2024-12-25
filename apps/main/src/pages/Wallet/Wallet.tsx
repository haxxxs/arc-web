import type { FC } from "react";

import { useNavigate } from "react-router-dom";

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
  const activeWallet = useTonWallet();
  const navigate = useNavigate();

  if (!activeWallet)
    return (
      <div className="bg-background pb-4">
        <WalletControls />
        <WalletActions />
        <StarsBalance balance={0} />
        <List withGap>
          <ListItem
            className="px-5 py-4"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">
                Create a new custom wallet in two clicks
              </div>
            }
            leftIcon={<AddSquareIcon className="stroke-accent fill-none" />}
            leftTopText={<div className="mt-0.5 text-base">Create wallet</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => navigate(`${AppRoute.import}?mode=secret-key`)}
          />
          <ListItem
            className="px-5 py-4"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">
                Add an existing wallet using a secret key
              </div>
            }
            leftIcon={<KeySquareIcon className="stroke-accent fill-none" />}
            leftTopText={<div className="mt-0.5 text-base">An existing wallet</div>}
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
      <StarsBalance balance={0} />
      <WalletAssets address={activeWallet?.address} />
      <WalletHistory />
    </div>
  );
};
