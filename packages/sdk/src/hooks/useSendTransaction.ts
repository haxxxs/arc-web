import type { Address } from "@ton/core";

import { useMutation } from "@tanstack/react-query";
import { Cell, internal, SendMode } from "@ton/core";
import { mnemonicToPrivateKey } from "@ton/crypto";

import { getWalletContract } from "../utils/getWalletContract";
import { useTonClient } from "./useTonClient";

// Интерфейс для описания отдельного сообщения в транзакции
interface TransactionMessage {
  value: bigint;
  to: Address;
  body?: string;
  bounce?: boolean;
}

// Расширенный интерфейс параметров для транзакции.
// Если свойство messages передано, то оно используется для формирования multi-message транзакции,
// иначе будут использованы legacy-параметры value/to/body.
interface MutateOptions {
  mnemonics: string[];
  publicKey: string;
  walletVersion: "V5R1" | "V4";
  // параметры для одиночного сообщения (legacy)
  value?: bigint;
  to?: Address;
  body?: string;
  lastSeqno?: number;
  mode?: SendMode;
  // новые параметры для мультимесседж транзакций
  messages?: TransactionMessage[];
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

      // Проверяем максимальное число сообщений в транзакции в зависимости от версии кошелька. Вообще, эта проверка не обязательна, она проводится и на tonconnect client
      if (options.messages) {
        if (options.walletVersion === "V4" && options.messages.length > 4) {
          throw new Error("Wallet version V4 supports a maximum of 4 messages per transaction.");
        }
        if (options.walletVersion === "V5R1" && options.messages.length > 255) {
          throw new Error("Wallet version V5R1 supports a maximum of 255 messages per transaction.");
        }
      }

      // Если задан массив сообщений, используем его для формирования multi-message транзакции.
      // Иначе, создаём одно сообщение на основе legacy-параметров.
      const messages = options.messages
        ? options.messages.map((msg, index) =>
            internal({
              value: msg.value,
              to: msg.to,
              body: msg.body ? Cell.fromBase64(msg.body) : undefined,
              bounce: msg.bounce ?? false,
              // Если это первое сообщение и кошелек не инициализирован, добавляем инициализацию.
              init: index === 0 && seqnoCurrent === 0 ? contract.init : undefined,
            }),
          )
        : [
            internal({
              // Используем операторы non-null, так как для legacy-варианта value и to обязательны.
              value: options.value!,
              to: options.to!,
              body: options.body ? Cell.fromBase64(options.body) : undefined,
              bounce: false,
              init: seqnoCurrent === 0 ? contract.init : undefined,
            }),
          ];

      // @ts-expect-error too hard to create correct typing between different wallet versions
      const transfer = contract.createTransfer({
        seqno: seqnoCurrent,
        secretKey: keyPair.secretKey,
        sendMode: options.mode === undefined ? SendMode.PAY_GAS_SEPARATELY : options.mode,
        messages,
      });

      await contract.send(transfer);

      return transfer;
    },
  });
};
