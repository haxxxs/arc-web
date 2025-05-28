import { memo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai";
import queryString from "query-string";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { useWalletTotalBalance } from "@arc/shared/hooks/useWalletTotalBalance";
import { cn } from "@arc/ui/cn";
import { ArrowCircleDownIcon } from "@arc/ui/icons/arrow-circle-down";
import { CopyIcon } from "@arc/ui/icons/copy";
import { ScannerIcon } from "@arc/ui/icons/scanner";

import { tonConnectParamsAtom } from "@/atoms/tonConnect";
import { showCameraAtom } from "@/atoms/ui";
import { StartParamsCodes } from "@/constants/launchParamsCodes";
import { AppRoute } from "@/constants/routes";
// import { useLaunchParams } from "@/utils/hooks/useEnvironmentAwareLaunchParams";
import { usePlatformFeature } from "@/hooks/platform";
import { parseTonTransferQRCode } from "@/utils/parseTonTransferUrl";
import { platformSupportsQRScan } from "@/utils/platformSupportsScanner";
import { serializeSendParams } from "@/utils/serialize";
import { decodeTonConnectStartAppParams } from "@/utils/tonConnect/decodeTonConnectStartAppParams";
import { parseTonConnectUrl } from "@/utils/tonConnect/parseTonConnect";

import { WalletsListModal } from "./WalletsListModal";

interface WalletControlsProps {
  walletName?: string;
  walletAddress?: string;
}

export const WalletControls: React.FC<WalletControlsProps> = memo(({ walletName, walletAddress }) => {
  const { t } = useTranslation("wallet");
  const lp = usePlatformFeature();
  const { formatCurrency } = useFormatter();
  const setShowCamera = useSetAtom(showCameraAtom);
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const { totalBalance, isLoading } = useWalletTotalBalance();

  const setTonConnectParams = useSetAtom(tonConnectParamsAtom);

  const handleQRScan = async () => {
    setShowCamera(true);
    const scanResult = await lp.scanQrCode({ text: t("CONTROLS.SCAN_QR") });
    setShowCamera(false);

    if (!scanResult) {
      toast.error(t("CONTROLS.SCAN_QR_CANCEL"));
      return;
    }

    if (scanResult.text.startsWith("tc://")) {
      const parsed = parseTonConnectUrl(scanResult.text);

      if (!parsed) {
        toast.error(t("CONTROLS.SCAN_QR_ERROR_TONCONNECT"));
        return;
      }

      setTonConnectParams(parsed);

      return;
    }

    // TODO: env var (Same that in referer)
    if (scanResult.text.startsWith("https://t.me/") && scanResult.text.includes("tonconnect")) {
      // @ts-expect-error conflict of ts and eslint config
      const startappParam = queryString.parseUrl(scanResult.text).query.startapp;

      if (!startappParam || typeof startappParam !== "string") {
        toast.error(t("CONTROLS.SCAN_QR_ERROR_TONCONNECT"));
        return;
      }

      const decoded = decodeTonConnectStartAppParams(startappParam);

      const parsed = parseTonConnectUrl("?" + decoded.slice(StartParamsCodes.TON_CONNECT.length + 1));

      setTonConnectParams(parsed);

      return;
    }

    const parsedResult = parseTonTransferQRCode(scanResult.text);

    if (!parsedResult) {
      toast.error(t("CONTROLS.SCAN_QR_ERROR_ADDRESS"));
      return;
    }

    navigate(`${AppRoute.send}${serializeSendParams({ toAddress: parsedResult })}`);
  };

  const handleCopyAddress = () => {
    if (!walletAddress) return;
    hapticFeedback.impactOccurred("light");
    try {
      const textarea = document.createElement("textarea");
      textarea.value = walletAddress;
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

  const showScanner = platformSupportsQRScan(lp.usePlatformData().platform);

  return (
    <>
      <div className="bg-background-secondary mb-4 rounded-2xl bg-[url('/images/balance-bg.svg')] bg-right bg-no-repeat p-5">
        {walletAddress && (
          <div className="mb-4 flex items-center justify-between">
            <button className="flex items-center" type="button" onClick={() => setIsOpen(true)}>
              <span className="text-text text-headline font-medium">{walletName || "N/A"}</span>
              <ArrowCircleDownIcon
                className={cn("stroke-text fill-none transition-transform duration-300", isOpen && "rotate-180")}
              />
            </button>
            <div className="flex items-center gap-2">
              {showScanner && <ScannerIcon className="stroke-text h-6 w-6 fill-none" onClick={handleQRScan} />}
            </div>
          </div>
        )}

        {walletAddress ? (
          <div className="mb-7">
            {isLoading ? (
              <div className="inline-flex h-9 w-20 animate-pulse rounded-xl bg-black/10 dark:bg-white/10" />
            ) : (
              <h2 className="text-text overflow-hidden text-ellipsis whitespace-nowrap text-3xl font-bold">
                $ {formatCurrency(totalBalance)}
              </h2>
            )}
          </div>
        ) : (
          <div className="mb-7 mt-3">
            <h2 className="text-text overflow-hidden text-ellipsis whitespace-nowrap text-3xl font-bold">
              $ {formatCurrency(0)}
            </h2>
          </div>
        )}

        {walletAddress ? (
          <div
            className="flex w-min items-center"
            role="button"
            tabIndex={0}
            onClick={handleCopyAddress}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCopyAddress();
              }
            }}
          >
            <span className="text-text-secondary text-headline whitespace-nowrap font-medium">
              {trimAddress(walletAddress, 8, 8)}
            </span>
            <CopyIcon bold className="stroke-text-secondary ml-1 h-4 w-4 fill-none" />
          </div>
        ) : (
          <span className="text-text-secondary text-headline whitespace-nowrap font-medium">
            {t("CONTROLS.CONNECT_WALLET")}
          </span>
        )}
      </div>

      <WalletsListModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
        }}
      />
    </>
  );
});

WalletControls.displayName = "WalletControls";
