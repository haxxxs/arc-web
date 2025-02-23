import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";

import axiosInstance from "@/api/architecton";
import { authTokenAtom } from "@/atoms/user";

import { type HistoryItemDTO } from "./useHistory";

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

export const useBanksInfo = ({ walletAddress, hideToast = false }: { walletAddress?: string; hideToast?: boolean }) => {
  const { t } = useTranslation();

  const authToken = useAtomValue(authTokenAtom);

  return useQuery<BanksInfoDTO>({
    queryKey: ["banks-info", authToken, walletAddress],
    queryFn: async () => {
      if (!walletAddress) return {} as BanksInfoDTO;

      try {
        const response = await axiosInstance.get<BanksInfoDTO>("/bank/info");

        return response.data;
      } catch (error) {
        if (!hideToast) {
          toast.error(t("ERRORS.CANT_FETCH"), { id: "useBanksInfo" });
        }

        console.error(error);

        return {} as BanksInfoDTO;
      }
    },
    enabled: !!authToken,

    staleTime: 5000,
    gcTime: 5000,
    refetchInterval: 10000,
  });
};
