import { useAtom } from "jotai";

import { recentAddressesAtom } from "@/atoms/recentAddresses";

export const useRecentAddresses = () => {
  const [recentAddresses, setRecentAddresses] = useAtom(recentAddressesAtom);

  return { recentAddresses, setRecentAddresses };
};
