import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";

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

export const useBanksInfo = () => {
  const { t } = useTranslation();

  const authToken = useAtomValue(authTokenAtom);
  const wallet = useTonWallet();

  if (!wallet) {
    throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
  }

  return useQuery<BanksInfoDTO>({
    queryKey: ["banks-info", authToken],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get<BanksInfoDTO>("/bank/info");

        return response.data;
      } catch (error) {
        console.error(error);
        toast.error(t("ERRORS.CANT_FETCH"));

        return {} as BanksInfoDTO;
      }
    },
    enabled: !!authToken,

    staleTime: 5000,
    gcTime: 5000,
  });
};
