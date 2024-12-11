import { beginCell, storeStateInit } from "@ton/core";
import { mnemonicToPrivateKey } from "@ton/crypto";

import { getWalletContract } from "@arc/sdk";

// prettier-ignore
import { type ConnectProofPayload, getPlatform } from "./helpers";
// prettier-ignore
import { CONNECT_EVENT_ERROR_CODES, SEND_TRANSACTION_ERROR_CODES } from "./types";

import type {
  ConnectEvent,
  ConnectItemReply,
  DeviceInfo,
  DisconnectEvent,
  SendTransactionRpcResponseError,
  SendTransactionRpcResponseSuccess,
  TonProofItemReplySuccess,
} from "./types";

export const getDeviceInfo = (appVersion: string, maxMessages: number): DeviceInfo => ({
  platform: getPlatform(),
  // TODO: Change to architectin
  appName: "Architec.ton",
  appVersion,
  maxProtocolVersion: 2,
  features: [
    "SendTransaction",
    {
      name: "SendTransaction",
      maxMessages,
    },
  ],
});

export const connectWalletResponse = (options: {
  maxMessages: number;
  replyItems: ConnectItemReply[];
  appVersion: string;
}): ConnectEvent => ({
  id: Date.now(),
  event: "connect",
  payload: {
    items: options.replyItems,
    device: getDeviceInfo(options.appVersion, options.maxMessages),
  },
});

export const connectRejectResponse = (): ConnectEvent => ({
  id: Date.now(),
  event: "connect_error",
  payload: {
    code: CONNECT_EVENT_ERROR_CODES.USER_REJECTS_ERROR,
    message: "Reject Request",
  },
});

export const disconnectResponse = (id: string): DisconnectEvent => ({
  event: "disconnect",
  id,
  payload: {},
});

export const sendTransactionErrorResponse = (id: string): SendTransactionRpcResponseError => ({
  id,
  error: {
    code: SEND_TRANSACTION_ERROR_CODES.USER_REJECTS_ERROR,
    message: "Reject Request",
  },
});

export const sendTransactionSuccessResponse = (id: string, boc: string): SendTransactionRpcResponseSuccess => ({
  id,
  result: boc,
});

export const sendBadRequestResponse = (id: string, name: string): SendTransactionRpcResponseError => ({
  error: {
    code: SEND_TRANSACTION_ERROR_CODES.BAD_REQUEST_ERROR,
    message: `Method "${name}" does not supported by the wallet app`,
  },
  id,
});

export const createTonProofItem = (signature: Uint8Array, proof: ConnectProofPayload, stateInit?: string) => ({
  timestamp: proof.timestamp, // 64-bit unix epoch time of the signing operation (seconds)
  domain: {
    lengthBytes: proof.domainBuffer.byteLength, // AppDomain Length
    value: proof.domainBuffer.toString("utf8"), // app domain name (as url part, without encoding)
  },
  signature: Buffer.from(signature).toString("base64"), // base64-encoded signature
  payload: proof.payload, // payload from the request,
  stateInit, // state init for a wallet
});

export const toTonProofItemReply = async (options: {
  signTonConnect: (bufferToSign: Buffer) => Promise<Uint8Array>;
  proof: ConnectProofPayload;
  wallet: {
    publicKey: string;
    walletVersion: "V5R1" | "V4";
    address: string;
  };
  mnemonic: string[];
}): Promise<TonProofItemReplySuccess> => {
  const signature = await options.signTonConnect(options.proof.bufferToSign);

  const keyPair = await mnemonicToPrivateKey(options.mnemonic);

  const WalletContract = getWalletContract(options.wallet.walletVersion);
  const contract = WalletContract.create({
    workchain: 0,
    publicKey: keyPair.publicKey,
  });

  const stateInit = beginCell().storeWritable(storeStateInit(contract.init)).endCell().toBoc().toString("base64");

  const tonProofItem = createTonProofItem(signature, options.proof, stateInit);

  return {
    name: "ton_proof",
    proof: tonProofItem,
  };
};
