import { type Address } from "@ton/core";

export interface TransactionMessage {
  value: bigint;
  to: Address;
  body?: string;
  bounce?: boolean;
}

export interface TxParams {
  to?: string;
  body?: string;
  value?: bigint;
  mode?: number;
  bodyHash?: string;
  messages?: TransactionMessage[];
}
