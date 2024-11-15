import { atom } from "jotai";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";

type OrderDataProps = {
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  fromValue?: string;
  toValue?: string;
  type?: string;
};

export const orderDataAtom = atom<OrderDataProps>({});
export const createOrderAtom = atom(
  (get) => get(orderDataAtom),
  (_, set, action: Partial<OrderDataProps>) => {
    set(orderDataAtom, (data) => ({ ...data, ...action }));
  },
);
