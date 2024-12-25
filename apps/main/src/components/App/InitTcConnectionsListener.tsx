import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { postEvent } from "@telegram-apps/sdk-react";
import { useAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";

import { tonConnectParamsAtom } from "@/atoms/tonConnect";
import { sleep } from "@/utils/sleep";
import { useConnectionResponseMutation } from "@/utils/tonConnect/hooks";
import { type ConnectItemReply, type DAppManifest } from "@/utils/tonConnect/types";

import { TonConnectModal } from "../TonConnectModal";
import { WalletsListModal } from "../Wallet/WalletsListModal";

export const InitTcConnectionsListener = () => {
  const [params, setParams] = useAtom(tonConnectParamsAtom);
  const [walletsListIsOpen, setWalletsListIsOpen] = useState(false);

  const activeWallet = useTonWallet();

  const { mutateAsync: handleTonConnect } = useConnectionResponseMutation();

  useEffect(() => {
    if (!params) return;

    if (!activeWallet) {
      toast.error("You need to create your wallet first", { duration: 8000 });
      setParams(null);
    }
  }, [activeWallet, params, setParams]);

  const handleClose = async (replyItems?: ConnectItemReply[], manifest?: DAppManifest) => {
    if (!params) return;

    if (!replyItems && !manifest) {
      setParams(null);
    }

    await await handleTonConnect({
      params,
      replyItems,
      manifest,
    });

    if (params.needReturnBack) {
      await sleep(1000);
      postEvent("web_app_close");
    }

    setParams(null);
  };

  return (
    <>
      <TonConnectModal
        hideButton={walletsListIsOpen}
        isOpen={!!params}
        params={params?.request ?? null}
        onAccountClick={() => {
          setWalletsListIsOpen(true);
        }}
        onClose={handleClose}
      />

      <WalletsListModal
        hideButton
        isOpen={walletsListIsOpen}
        onClose={() => {
          setWalletsListIsOpen(false);
        }}
      />
    </>
  );
};
