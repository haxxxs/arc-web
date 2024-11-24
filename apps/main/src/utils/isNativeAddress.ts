import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

export const isNativeAddress = (address: string | null) => address === NATIVE_TON_ADDRESS;
