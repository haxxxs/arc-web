import { atom } from "jotai";

export const myOrdersListTypeAtom = atom<"active" | "history">("active");
