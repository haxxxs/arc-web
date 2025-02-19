import { isValidAddress } from "@arc/shared/utils/isValidAddress";

export const parseTonTransferQRCode = (scanResult: string): string | undefined => {
  if (isValidAddress(scanResult)) {
    return scanResult;
  }

  const regex = /^ton:\/\/transfer\/([a-zA-Z0-9\-_]+)$/;
  const match = scanResult.match(regex);

  if (match) {
    return match[1];
  }

  return undefined;
};
