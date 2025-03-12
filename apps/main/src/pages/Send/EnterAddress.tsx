import type { MouseEventHandler } from "react";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { qrScanner, readTextFromClipboard, useLaunchParams } from "@telegram-apps/sdk-react";

import { useTranslation } from "@arc/i18n";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { cn } from "@arc/ui/cn";
import { ScannerIcon } from "@arc/ui/icons/scanner";

import { ShowMainButton } from "@/components/MainButton";
import { RecentAddresses } from "@/components/RecentAddresses/RecentAddresses";
import { AppRoute } from "@/constants/routes";
import { parseTonTransferQRCode } from "@/utils/parseTonTransferUrl";
import { platformSupportsQRScan } from "@/utils/platformSupportsScanner";
import { serializeSendParams } from "@/utils/serialize";

export const EnterAddress = ({
  assetAddress,
  amount,
  isNFT,
}: {
  assetAddress: string;
  amount?: string;
  isNFT?: boolean;
}) => {
  const { t } = useTranslation("wallet");
  const lp = useLaunchParams();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");

  const showScanner = platformSupportsQRScan(lp.platform);

  const navigateToNextStep = (toAddress: string) =>
    navigate(`${AppRoute.send}${serializeSendParams({ assetAddress, toAddress, amount, isNFT })}`);

  const handleQRScan = async () => {
    const scanResult = await qrScanner.open({ text: t("SEND.SCAN_ADDRESS") });

    if (!scanResult) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    const parsedResult = parseTonTransferQRCode(scanResult);

    if (!parsedResult) {
      toast.error(t("SEND.SCAN_ADDRESS_ERROR"));
      return;
    }

    navigateToNextStep(parsedResult);
  };

  const handleContinue = () => {
    if (isValidAddress(address)) {
      navigateToNextStep(address);
    }
  };

  return (
    <ShowMainButton hidden={!isValidAddress(address)} title={t("UI.CONTINUE")} onClick={handleContinue}>
      <AddressInput onAddressChange={setAddress} onScan={showScanner ? handleQRScan : undefined} />
      <div className="bg-separator -mx-4 my-4 h-0.5 w-[calc(100%+2rem)]" />

      <RecentAddresses
        onAddressClick={(addr) => {
          navigateToNextStep(addr);
        }}
      />
    </ShowMainButton>
  );
};

interface AddressInputProps {
  onAddressChange: (address: string) => void;
  onScan?: () => void;
}

const AddressInput = ({ onAddressChange, onScan }: AddressInputProps) => {
  const { t } = useTranslation();
  const lp = useLaunchParams();
  const [address, setAddress] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const [isFocused, setIsFocused] = useState(false);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress(e.target.value);
    onAddressChange(e.target.value);
  };

  const handlePaste: MouseEventHandler<HTMLButtonElement> = async (e) => {
    try {
      e.stopPropagation();
      if (lp.platform === "web") {
        navigator.clipboard.readText().then((text) => {
          setAddress(text);
          onAddressChange(text);
        });
      } else {
        const clipboardText = await readTextFromClipboard();
        if (clipboardText !== null) {
          setAddress(clipboardText);
          onAddressChange(clipboardText);
        }
      }
    } catch (err) {
      const clipboardText = await readTextFromClipboard();
      if (clipboardText !== null) {
        setAddress(clipboardText);
        onAddressChange(clipboardText);
        return;
      }

      toast.error(err instanceof Error ? err.message : t("ERRORS.CANT_READ_CLIPBOARD"), { id: "paste-error" });
    }
  };

  const handleScan: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    onScan?.();
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const isInvalidAddress = address.length && !isValidAddress(address);

  return (
    <div
      className={cn(
        "bg-background-secondary flex items-center rounded-2xl border-2 border-transparent px-4 py-2.5 transition-all duration-200 ease-in-out focus:outline-none",
        isFocused && "border-accent",
        isInvalidAddress && "border-negative",
      )}
      role="presentation"
      onClick={() => inputRef.current?.focus()}
    >
      <input
        ref={inputRef}
        className="text-text placeholder-text-secondary w-full flex-grow bg-transparent text-base outline-none"
        placeholder={t("CHECKOUT.ADDRESS")}
        type="text"
        value={address}
        onBlur={() => setIsFocused(false)}
        onChange={handleAddressChange}
        onFocus={() => setIsFocused(true)}
      />

      <div className="ml-4 flex flex-shrink-0 items-center space-x-2">
        <button
          className={cn(
            "text-accent rounded px-2 py-1 transition-colors duration-200 ease-in-out",
            isInvalidAddress && "text-negative",
          )}
          type="button"
          onClick={handlePaste}
        >
          {t("UI.PASTE")}
        </button>

        <button
          aria-label="Refresh"
          className="rounded p-1 transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-40"
          disabled={!onScan}
          type="button"
          onClick={handleScan}
        >
          <ScannerIcon className={cn("stroke-accent h-6 w-6 fill-none", isInvalidAddress && "stroke-negative")} />
        </button>
      </div>
    </div>
  );
};
