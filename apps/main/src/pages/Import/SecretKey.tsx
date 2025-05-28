import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { mnemonicNew } from "@ton/crypto";
import { atom, useAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallets } from "@arc/sdk";
import { CopyIcon } from "@arc/ui/icons/copy";
import { Loader } from "@arc/ui/loader";

import { ShowMainButton } from "@/components/MainButton/ShowMainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { AppRoute } from "@/constants/routes";

const mnemonicAtom = atom<string[]>([]);

export const SecretKey = () => {
  const { t } = useTranslation("wallet");

  const navigate = useNavigate();

  const [mnemonic, setMnemonic] = useAtom(mnemonicAtom);
  const mnemonicExists = mnemonic.length > 0;
  const [hideMainButton, setHideMainButton] = useState(false);

  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const { addWallet, list } = useTonWallets();

  useEffect(() => {
    if (mnemonicExists) return;

    mnemonicNew(24).then((mn) => {
      setMnemonic(mn);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = useCallback(async () => {
    setHideMainButton(true);
    try {
      const pin = await promptPincode(list.length > 0 ? "get" : "set");

      if (!pin) {
        throw new Error(t("ERRORS.OPERATION_CANCELLED"));
      }

      if (!mnemonicExists) {
        throw new Error(t("ERRORS.ISSUE_WITH_GENERATE"));
      }

      addWallet(mnemonic, pin, "V5R1");

      setMnemonic([]);

      navigate(AppRoute.wallet);
    } catch (err) {
      setHideMainButton(false);
      hapticFeedback.notificationOccurred("error");
      toast.error(err instanceof Error ? err.message : t("ERRORS.ISSUE_WITH_GENERATE"));
    }
  }, [navigate, mnemonic, mnemonicExists, addWallet, promptPincode, list.length, setMnemonic, t]);

  const handleCopy = () => {
    if (!mnemonic.join(" ")) return;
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
  };

  return (
    <ShowMainButton
      title={hideMainButton ? undefined : t("UI.NEXT")}
      onClick={hideMainButton ? undefined : handleSubmit}
    >
      <h1 className="text-title-1 text-text mb-5 mt-4 font-medium">{t("IMPORT.YOUR_SECRET_KEY")}</h1>

      {/* TODO: skeleton */}
      {!mnemonicExists ? (
        <div className="flex h-[408px] items-center justify-center">
          <Loader />
        </div>
      ) : (
        <div className="bg-background-secondary mb-5 flex h-[408px] flex-col flex-wrap gap-2 gap-x-12 rounded-2xl px-8 py-4">
          {mnemonic.map((word, idx) => (
            // eslint-disable-next-line react/no-array-index-key
            <div key={`mnemonic-word-${idx}`}>
              <span className="text-text-secondary">{idx + 1}.</span> {word}
            </div>
          ))}
        </div>
      )}

      {mnemonicExists && (
        <button
          className="border-accent text-accent mx-auto flex w-min items-center justify-center gap-2 rounded-2xl border px-6 py-2"
          type="button"
          onClick={handleCopy}
        >
          <CopyIcon className="stroke-accent h-6 w-6 fill-none stroke-1" />
          <span className="whitespace-nowrap">{t("IMPORT.COPY_TO_CLIPBOARD")}</span>
        </button>
      )}

      {PincodeModalComponent}
    </ShowMainButton>
  );
};
