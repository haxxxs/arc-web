import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import { useSetAtom } from "jotai";

import { showMenuAtom } from "@/atoms/ui";

import { ChooseAsset } from "./ChooseAsset";
import { Confirm } from "./Confirm";
import { EnterAddress } from "./EnterAddress";
import { EnterAmount } from "./EnterAmount";

export const SendRoutes = () => {
  const showMenu = useSetAtom(showMenuAtom);

  const [searchParams] = useSearchParams();
  const assetAddress = searchParams.get("assetAddress") || undefined;
  const toAddress = searchParams.get("toAddress") || undefined;
  const amount = searchParams.get("amount") || undefined;
  const isNFT = searchParams.get("isNFT") || undefined;

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  if (!assetAddress) {
    return <ChooseAsset amount={amount} toAddress={toAddress} />;
  }

  if (!toAddress) {
    return <EnterAddress amount={amount} assetAddress={assetAddress} isNFT={isNFT === "true"} />;
  }

  if (!amount) {
    return <EnterAmount assetAddress={assetAddress} toAddress={toAddress} />;
  }

  return <Confirm amount={amount} assetAddress={assetAddress} isNFT={isNFT} toAddress={toAddress} />;
};
