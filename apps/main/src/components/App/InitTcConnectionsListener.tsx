import { useState } from "react";

import { postEvent } from "@telegram-apps/sdk-react";
import { useAtom } from "jotai";

import { tonConnectParamsAtom } from "@/atoms/tonConnect";
import { useConnectionResponseMutation } from "@/utils/tonConnect/hooks";
import { type ConnectItemReply, type DAppManifest } from "@/utils/tonConnect/types";

import { TonConnectModal } from "../TonConnectModal";
import { WalletsListModal } from "../Wallet/WalletsListModal";

export const InitTcConnectionsListener = () => {
  const [params, setParams] = useAtom(tonConnectParamsAtom);
  const [walletsListIsOpen, setWalletsListIsOpen] = useState(false);

  const { mutateAsync: handleTonConnect } = useConnectionResponseMutation();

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
