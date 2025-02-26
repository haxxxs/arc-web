import { useQuery } from "@tanstack/react-query";

import axiosInstance from "@/api/architecton";

interface StarsCurrencyRateResponse {
  rate: number;
}

export const useStarsCurrencyRate = () =>
  useQuery<number>({
    queryKey: ["starsCurrencyRate"],
    queryFn: async () => {
      const { data } = await axiosInstance.post<StarsCurrencyRateResponse>("/stars/currency_rate");
      return Number(data);
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
