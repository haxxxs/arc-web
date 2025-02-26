import { useQuery } from "@tanstack/react-query";

import axiosInstance from "@/api/architecton";

export interface StarsPack {
  amount: number;
}

interface StarsPacksResponse {
  packs: StarsPack[];
}

export const useStarsPacks = () =>
  useQuery<StarsPack[]>({
    queryKey: ["starsPacks"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<StarsPacksResponse>("/stars/packs");
      return data.packs;
    },
  });
