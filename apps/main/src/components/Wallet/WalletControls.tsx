import { memo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useHapticFeedback, useLaunchParams, useQRScanner } from "@telegram-apps/sdk-react";

import { trimAddress } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { ArrowCircleDownIcon } from "@arc/ui/icons/arrow-circle-down";
import { CopyIcon } from "@arc/ui/icons/copy";
import { ScannerIcon } from "@arc/ui/icons/scanner";

import { AppRoute } from "@/constants/routes";
import { useWalletTotalBalance } from "@/hooks/useWalletTotalBalance";
import { formatCurrency } from "@/utils/format";
import { isValidAddress } from "@/utils/isValidAddress";
import { serializeSendParams } from "@/utils/serialize";

import { WalletsListModal } from "./WalletsListModal";

interface WalletControlsProps {
  walletName?: string;
  walletAddress?: string;
}

export const WalletControls: React.FC<WalletControlsProps> = memo(({ walletName, walletAddress }) => {
  const lp = useLaunchParams();
  const haptic = useHapticFeedback();
  const qrScanner = useQRScanner();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const { totalBalance, isLoading } = useWalletTotalBalance(walletAddress);

  const handleQRScan = async () => {
    const result = await qrScanner.open();

    if (!result) {
      toast.error("You cancelled the scan");
      return;
    }

    if (!isValidAddress(result)) {
      toast.error("Scanned QR code is not a valid TON address");
      return;
    }

    console.info("scanned", result);
    console.info("walletAddress", `${AppRoute.send}${serializeSendParams({ toAddress: result })}`);

    navigate(`${AppRoute.send}${serializeSendParams({ toAddress: result })}`);
  };

  const handleCopyAddress = () => {
    if (walletAddress) {
      haptic.impactOccurred("light");
      const promise = navigator.clipboard.writeText(walletAddress);
      toast.promise(promise, {
        loading: "Copying...",
        success: "Successfully copied!",
        error: "Failed to copy",
      });
    }
  };

  const platformSupportsQRScan = lp.platform === "android" || lp.platform === "ios" || lp.platform === "android_x";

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
              {platformSupportsQRScan && (
                <ScannerIcon className="stroke-text h-6 w-6 fill-none" onClick={handleQRScan} />
              )}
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
              {trimAddress(walletAddress)}
            </span>
            <CopyIcon bold className="stroke-text-secondary ml-1 h-4 w-4 fill-none" />
          </div>
        ) : (
          <span className="text-text-secondary text-headline whitespace-nowrap font-medium">Connect your wallet</span>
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
