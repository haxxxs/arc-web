import { useQuery } from "@tanstack/react-query";
import { useTonAddress } from "@tonconnect/ui-react";
import { useAtomValue } from "jotai";

import axiosInstance from "@/api/architecton";
import { authTokenAtom } from "@/atoms/user";

export type HistoryItemDTO = Array<{
  type: string;
  utime: number;
  addressFrom: string;
  addressTo: string;
  status: boolean;
  value: number;
  symbol: string;
  comment: string;
}>;

export interface BanksInfoDTO {
  bnkAmount: number;
  bnkStackedAmount: number;
  arcAmount: number;
  arcStackedAmount: number;
  canStake: boolean;
  referrals: number;
  bankers: number;
  freeBanks: number;
  totalBanks: number;
  history: HistoryItemDTO;
  bankReferrals: {
    referralsCount: number;
    referralsPurchaseCount: number;
    reward: number;
  };
}

export const useBanksInfo = () => {
  const address = useTonAddress();

  const authToken = useAtomValue(authTokenAtom);

  return useQuery<BanksInfoDTO>({
    queryKey: ["banks-info", authToken],
    queryFn: async () => {
      if (!address) return {} as BanksInfoDTO;
      try {
        const response = await axiosInstance.get<BanksInfoDTO>("/bank/info");

        return response.data;
      } catch (error) {
        console.error(error);

        return {} as BanksInfoDTO;
      }
    },
    enabled: !!authToken,

    staleTime: 5000,
    gcTime: 5000,
  });
};
