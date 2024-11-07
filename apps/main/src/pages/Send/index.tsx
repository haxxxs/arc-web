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
  const assetAddress = searchParams.get("assetAddress");
  const toAddress = searchParams.get("toAddress");
  const amount = searchParams.get("amount");

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!assetAddress) {
    return <ChooseAsset />;
  }

  if (!toAddress) {
    return <EnterAddress assetAddress={assetAddress} />;
  }

  if (!amount) {
    return <EnterAmount assetAddress={assetAddress} toAddress={toAddress} />;
  }

  return <Confirm amount={amount} assetAddress={assetAddress} toAddress={toAddress} />;
};
