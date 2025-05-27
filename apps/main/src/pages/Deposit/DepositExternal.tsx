import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai";

import { Trans, useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { prefersDarkColorScheme } from "@/utils/prefersDarkColorScheme";

interface QRCodeStylingInterface {
  append: (element: HTMLElement) => void;
  update: (options: { data?: string }) => void;
}

export const DepositExternal = () => {
  const { t } = useTranslation("wallet");
  const wallet = useTonWallet();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qrRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStylingInterface | null>(null);

  const showMenu = useSetAtom(showMenuAtom);

  const createQRCode = useCallback(async () => {
    if (!wallet?.address) return;

    setLoading(true);
    setError(null);
    try {
      const QRCodeStyling = (await import("qr-code-styling")).default;

      if (!qrCodeRef.current) {
        // Add this check
        qrCodeRef.current = new QRCodeStyling({
          data: `ton://transfer/${wallet.address}`,
          width: 220,
          height: 220,
          dotsOptions: {
            color: prefersDarkColorScheme() ? "#ffffff" : "#232328",
            type: "extra-rounded",
          },
          backgroundOptions: {
            color: prefersDarkColorScheme() ? "#232324" : "#f7f9fb",
          },
          cornersSquareOptions: {
            type: "extra-rounded",
            color: prefersDarkColorScheme() ? "#ffffff" : "#232328",
          },
          cornersDotOptions: {
            color: prefersDarkColorScheme() ? "#ffffff" : "#232328",
          },
          qrOptions: {
            errorCorrectionLevel: "Q",
          },
        });
      } else {
        qrCodeRef.current.update({ data: wallet?.address });
      }

      if (qrRef.current && !qrRef.current.hasChildNodes()) {
        // Add this check
        qrCodeRef.current.append(qrRef.current);
      }
    } catch (e: unknown) {
      console.error(e);
      setError(t("DEPOSIT.QR_FAILED"));
    } finally {
      setLoading(false);
    }
  }, [wallet?.address, t]);

  useEffect(() => {
    createQRCode();
  }, [createQRCode]);

  const copyAddress = () => {
    if (!wallet?.address) return;
    hapticFeedback.impactOccurred("light");
    try {
      const textarea = document.createElement("textarea");
      textarea.value = wallet.address;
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


  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  return (
    <ShowMainButton title={t("UI.COPY_ADDRESS")} onClick={copyAddress}>
      <div className="mx-auto flex w-min flex-col items-center gap-3">
        <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("DEPOSIT.YOUR_ADDRESS")}</h1>

        <div className="text-text text-center text-base">
          <Trans
            components={{ span: <span className="text-accent font-medium" /> }}
            i18nKey="DEPOSIT.DEPOSIT_DESCRIPTION"
            ns="wallet"
          />
        </div>

        <div
          aria-label={t("UI.COPY_ADDRESS")}
          className="bg-background-secondary flex w-min flex-col gap-4 rounded-2xl p-4"
          role="button"
          tabIndex={0}
          onClick={copyAddress}
          onKeyDown={(e) => e.key === "Enter" && copyAddress()}
        >
          <div ref={qrRef} className={cn("h-56 w-56", loading ? "bg-text-secondary animate-pulse rounded-2xl" : "")}>
            {error && (
              <div className="flex flex-col items-center">
                <div className="text-negative my-auto text-center text-base">{error}</div>
                <button type="button" onClick={createQRCode}>
                  {t("UI.RETRY")}
                </button>
              </div>
            )}
          </div>
          <div className="text-text break-all font-mono text-base">{wallet?.address}</div>
        </div>
      </div>
    </ShowMainButton>
  );
};
