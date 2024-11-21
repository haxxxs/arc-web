import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useSetAtom } from "jotai";

import { useTonWallets } from "@arc/sdk";
import { CopyIcon } from "@arc/ui/assets/icons/copy";
import { FingerScanIcon } from "@arc/ui/assets/icons/finger-scan";
import { KeyIcon } from "@arc/ui/assets/icons/key";
import { Lock1Icon } from "@arc/ui/assets/icons/lock-1";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { sleep } from "@/utils/sleep";

export const WalletSafety: React.FC = () => {
  const { updatePin } = useTonWallets();
  const setShowMenu = useSetAtom(showMenuAtom);
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [mnemonic, setMnemonic] = useState<string[]>([]);
  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  useEffect(() => {
    setShowMenu(!showMnemonic);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMnemonic]);

  const handleChangePincode = async () => {
    const oldPin = await promptPincode("change");
    if (!oldPin) {
      toast.error("Operation is cancelled");
      return;
    }

    await sleep(444);

    const newPin = await promptPincode("set");
    if (!newPin) {
      toast.error("Operation is cancelled");
      return;
    }

    updatePin(oldPin, newPin);

    toast.success("PIN code is changed");
  };

  const handleShowMnemonic = async () => {
    if (mnemonic.length > 0) {
      setShowMnemonic(true);
      return;
    }

    const mnemonicArray = await promptPincode("decode");

    if (!mnemonicArray) {
      toast.error("Operation is cancelled");
      return;
    }

    setMnemonic(mnemonicArray);
    setShowMnemonic(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mnemonic.join(" "));
    toast("Copied to clipboard");
  };

  const handleComingFeatureClick = () => {
    toast("Feature will be available soon", {
      icon: <Lock1Icon className="fill-accent h-5 w-5" />,
    });
  };

  if (showMnemonic) {
    return (
      <ShowMainButton title="Back" onClick={() => setShowMnemonic(false)}>
        <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">Your Secret Key</h1>

        <div className="bg-background-secondary mb-5 flex h-[408px] flex-col flex-wrap gap-2 gap-x-12 rounded-2xl px-8 py-4">
          {mnemonic.map((word, idx) => (
            // eslint-disable-next-line react/no-array-index-key
            <div key={`mnemonic-word-${idx}`}>
              <span className="text-text-secondary">{idx + 1}.</span> {word}
            </div>
          ))}
        </div>

        <button
          className="border-accent text-accent mx-auto flex w-min items-center justify-center gap-2 rounded-2xl border px-6 py-2"
          type="button"
          onClick={handleCopy}
        >
          <CopyIcon className="stroke-accent h-6 w-6 fill-none stroke-1" />
          <span className="whitespace-nowrap">Copy to clipboard</span>
        </button>
      </ShowMainButton>
    );
  }

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">Wallet Safety</h1>

      <List withGap>
        <ListItem
          leftIcon={<Lock1Icon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">Change the PIN Code</div>}
          onClick={handleChangePincode}
        />
        <ListItem
          leftIcon={<KeyIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">View the Secret Key</div>}
          onClick={handleShowMnemonic}
        />
        <ListItem
          className="opacity-50"
          leftIcon={<FingerScanIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">Biometric Data</div>}
          rightTopText={<div className="text-accent text-base">OFF</div>}
          onClick={handleComingFeatureClick}
        />
      </List>

      <div className="text-caption-1 text-text-secondary mt-2 flex px-5">
        Verification of biometric data can always be replaced by entering a PIN code
      </div>

      {PincodeModalComponent}
    </>
  );
};
