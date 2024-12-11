import toast from "react-hot-toast";

import { trimAddress, useTonWallet } from "@arc/sdk";
import { ArrowDropdownIcon } from "@arc/ui/assets/icons/arrow-dropdown";
import { LogoFillIcon } from "@arc/ui/assets/icons/logo-fill";
import { Drawer } from "@arc/ui/drawer";
import { ListItem } from "@arc/ui/list-item";
import { Skeleton } from "@arc/ui/skeleton";

import { useConnectTonConnectAppMutation, useManifest } from "@/utils/tonConnect/hooks";
import { type ConnectItemReply, type ConnectRequest, type DAppManifest } from "@/utils/tonConnect/types";

import { ShowMainButton } from "./MainButton";
import { usePincodeModal } from "./Pincode/usePincodeModal";

export const TonConnectModal = ({
  hideButton,
  params,
  isOpen,
  onAccountClick,
  onClose,
}: {
  hideButton: boolean;
  params: ConnectRequest | null;
  isOpen: boolean;
  onAccountClick: () => void;
  onClose: (replyItems?: ConnectItemReply[], manifest?: DAppManifest) => void;
}) => {
  const { data: manifest, isLoading, isError } = useManifest(params);

  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const { mutateAsync: handleTonConnectApp } = useConnectTonConnectAppMutation();

  const activeWallet = useTonWallet();

  if (!activeWallet) {
    return null;
  }

  const handleConnectClick = async () => {
    if (!params || !manifest) return;
    try {
      const mnemonic = await promptPincode("decode");
      if (!mnemonic) {
        toast.error("Connection cancelled");
        onClose();
        return;
      }

      const result = await handleTonConnectApp({ request: params, manifest, mnemonic });

      onClose(result, manifest);
    } catch (err) {
      console.error(err);
      onClose();
    }
  };

  return (
    <>
      <ShowMainButton
        hidden={!isOpen || isLoading || isError || hideButton}
        title="Connect"
        onClick={handleConnectClick}
      >
        <Drawer height="full" isOpen={isOpen} onClose={onClose}>
          <div className="flex h-full flex-col items-center bg-[url('/images/connect-bg.svg')] bg-contain bg-[0px_-47px] bg-no-repeat p-4">
            <div className="mt-16 flex w-full justify-around">
              <div className="border-accent bg-tonconnect-app-logo-light dark:bg-tonconnect-app-logo-dark shadow-tonconnect-app-logo-light dark:shadow-tonconnect-app-logo-dark rounded-3xl border-4">
                <LogoFillIcon className="fill-accent stroke-accent h-24 w-24 p-5" />
              </div>

              <div className="border-accent bg-tonconnect-app-logo-light dark:bg-tonconnect-app-logo-dark shadow-tonconnect-app-logo-light dark:shadow-tonconnect-app-logo-dark rounded-3xl border-4">
                {manifest?.iconUrl ? (
                  <img alt={manifest?.name} className="h-24 w-24 rounded-3xl p-5" src={manifest.iconUrl} />
                ) : (
                  <Skeleton className="h-24 w-24 rounded-2xl" />
                )}
              </div>
            </div>

            <div className="text-title-2 text-text mt-4">
              Connect to{" "}
              {manifest?.name ? (
                <span className="text-accent">{manifest.name}</span>
              ) : (
                <Skeleton className="-mb-1.5 mr-1 inline-block h-6 w-24" />
              )}
              ?
            </div>

            <div className="text-text mt-2 text-center text-base">
              {manifest?.name ? (
                <span>{manifest.name}</span>
              ) : (
                <Skeleton className="-mb-1 mr-1 inline-block h-5 w-24" />
              )}{" "}
              is requesting access <br /> to your wallet address:
            </div>

            <div className="mt-5 w-full">
              <ListItem
                fullWidth
                leftBottomText={trimAddress(activeWallet.address)}
                leftTopText={activeWallet.walletName}
                rightIcon={<ArrowDropdownIcon className="stroke-text-secondary h-4 w-4" />}
                onClick={onAccountClick}
              />
            </div>

            <div className="text-subhead text-text-secondary mt-auto text-center">
              {isError ? (
                <span className="text-negative">Can&apos;t fetch app manifest</span>
              ) : (
                "Be sure to check the service address before  connecting the wallet"
              )}
            </div>
          </div>
        </Drawer>
      </ShowMainButton>
      {isOpen && PincodeModalComponent}
    </>
  );
};
