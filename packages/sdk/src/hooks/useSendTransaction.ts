import type { Address } from "@ton/core";

import { useMutation } from "@tanstack/react-query";
import { Cell, internal, SendMode } from "@ton/core";
import { mnemonicToPrivateKey } from "@ton/crypto";

import { getWalletContract } from "../utils/getWalletContract";
import { useTonClient } from "./useTonClient";

interface MutateOptions {
  mnemonics: string[];
  publicKey: string;
  walletVersion: "V5R1" | "V4";
  value: bigint;
  to: Address;
  body?: string;
  lastSeqno?: number;
  mode?: SendMode;
}

interface Options {
  network?: "testnet" | "mainnet";
}

export const useSendTransaction = ({ network }: Options = {}) => {
  const { data: tonClient } = useTonClient({ network });

  return useMutation({
    mutationKey: ["sendTransaction", network],
    mutationFn: async (options: MutateOptions) => {
      if (!tonClient) {
        throw new Error("Ton client not found");
      }

      const keyPair = await mnemonicToPrivateKey(options.mnemonics);

      const WalletContract = getWalletContract(options.walletVersion);
      const wallet = WalletContract.create({
        workchain: 0,
        publicKey: keyPair.publicKey,
      });

      const contract = tonClient.open(wallet);

      // TODO: add check for seqno, need storing in global state (seqnoCurrent needs to be larger than lastSeqno)
      const seqnoCurrent: number = await contract.getSeqno();
      // setLastSeqno

      // @ts-expect-error too hard to create correct typing between different wallet versions
      const transfer = contract.createTransfer({
        seqno: seqnoCurrent,
        secretKey: keyPair.secretKey,
        sendMode: options.mode === undefined ? SendMode.PAY_GAS_SEPARATELY : options.mode,
        messages: [
          internal({
            value: options.value,
            to: options.to,
            body: options.body ? Cell.fromBase64(options.body) : undefined,
            bounce: false,
            init: seqnoCurrent === 0 ? contract.init : undefined,
          }),
        ],
      });

      await contract.send(transfer);

      return transfer;
    },
  });
};
