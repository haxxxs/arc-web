import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";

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

export const useHistory = () => {
  const authToken = useAtomValue(authTokenAtom);
  const wallet = useTonWallet();
  const { t } = useTranslation();

  if (!wallet) {
    throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
  }

  return useQuery<HistoryItemDTO>({
    queryKey: ["history", authToken],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get<HistoryItemDTO>("/history");

        return response.data;
      } catch (error) {
        console.error(error);
        toast.error(t("ERRORS.CANT_FETCH"));

        return [];
      }
    },
    enabled: !!authToken,

    refetchOnMount: true,
    staleTime: 5000,
    gcTime: 5000,
  });
};
