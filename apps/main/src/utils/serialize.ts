import { createSerializer, parseAsBoolean, parseAsString } from "nuqs/server";

// can also be imported from 'nuqs' in client code

const sendSearchParams = {
  toAddress: parseAsString,
  assetAddress: parseAsString,
  amount: parseAsString,
  isNFT: parseAsBoolean,
};

export const serializeSendParams = createSerializer(sendSearchParams);
