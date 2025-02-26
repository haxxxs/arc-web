import { Cell } from "@ton/core";

export const isValidBoc = (boc: string) => {
  try {
    return !!Cell.fromBase64(boc);
  } catch {
    return false;
  }
};
