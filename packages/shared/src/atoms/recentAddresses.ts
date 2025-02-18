import { atomWithStorage } from "jotai/utils";

export interface RecentAddress {
  address: string;
  lastTxDate: number;
  lastTokenAmount: string;
  lastTokenSymbol: string;
  lastTokenImage?: string;
  lastNetwork: string;
}

const MAX_RECENT_ADDRESSES = 5;

export const recentAddressesAtom = atomWithStorage<RecentAddress[]>("@arc/main/recent-addresses", []);

export const addRecentAddress = (
  addresses: RecentAddress[],
  newAddress: RecentAddress,
): RecentAddress[] => {
  const filteredAddresses = addresses.filter(
    (addr) => addr.address !== newAddress.address
  );

  const updatedAddresses = [newAddress, ...filteredAddresses];

  return updatedAddresses.slice(0, MAX_RECENT_ADDRESSES);
};
