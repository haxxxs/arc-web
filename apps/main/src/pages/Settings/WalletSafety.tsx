import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallets } from "@arc/sdk";
import { sleep } from "@arc/shared/utils/sleep";
import { CopyIcon } from "@arc/ui/icons/copy";
import { FingerScanIcon } from "@arc/ui/icons/finger-scan";
import { KeyIcon } from "@arc/ui/icons/key";
import { Lock1Icon } from "@arc/ui/icons/lock-1";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { hapticFeedback } from "@telegram-apps/sdk-react";

export const WalletSafety: React.FC = () => {
  const { t } = useTranslation("wallet");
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
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    await sleep(444);

    const newPin = await promptPincode("set");
    if (!newPin) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    updatePin(oldPin, newPin);

    toast.success(t("SETTINGS.PIN_CHANGED"));
  };

  const handleShowMnemonic = async () => {
    if (mnemonic.length > 0) {
      setShowMnemonic(true);
      return;
    }

    const mnemonicArray = await promptPincode("decode");

    if (!mnemonicArray) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    setMnemonic(mnemonicArray);
    setShowMnemonic(true);
  };

  const handleCopy = () => {
    hapticFeedback.impactOccurred("light");
    try {
      const textarea = document.createElement("textarea");
      textarea.value = mnemonic.join(" ");
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("UI.SUCCESSFULLY_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  }

  const handleComingFeatureClick = () => {
    toast(t("ERRORS.COMING_SOON"), {
      icon: <Lock1Icon className="fill-accent h-5 w-5" />,
    });
  };

  if (showMnemonic) {
    return (
      <ShowMainButton title={t("UI.BACK")} onClick={() => setShowMnemonic(false)}>
        <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("IMPORT.YOUR_SECRET_KEY")}</h1>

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
          <span className="whitespace-nowrap">{t("IMPORT.COPY_TO_CLIPBOARD")}</span>
        </button>
      </ShowMainButton>
    );
  }

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("SETTINGS.WALLET_SAFETY")}</h1>

      <List withGap>
        <ListItem
          leftIcon={<Lock1Icon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.CHANGE_PIN_CODE")}</div>}
          onClick={handleChangePincode}
        />
        <ListItem
          leftIcon={<KeyIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.VIEW_SECRET_KEY")}</div>}
          onClick={handleShowMnemonic}
        />
        <ListItem
          className="opacity-50"
          leftIcon={<FingerScanIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.BIO_DATA")}</div>}
          rightTopText={<div className="text-accent text-base">{t("SETTINGS.OFF")}</div>}
          onClick={handleComingFeatureClick}
        />
      </List>

      <div className="text-caption-1 text-text-secondary mt-2 flex px-5">{t("SETTINGS.BIOMETRIC_WARNING")}</div>

      {PincodeModalComponent}
    </>
  );
};
