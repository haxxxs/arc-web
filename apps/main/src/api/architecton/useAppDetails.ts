import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import axiosInstance from "@/api/architecton";
import { authTokenAtom } from "@/atoms/user";

interface Resource {
  type: "telegram" | "jetton" | "web";
  title: string;
  icon: string;
}

export interface AppDetailsDTO {
  id: string;
  title: string;
  subtitle: string;
  isPartner: boolean;
  icon: string;
  description: string;
  categoryId: string;
  url: string;
  gallery: string[];
  resources: Resource[];
  slug: string;
}

export const useAppDetails = (appId: string) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<AppDetailsDTO>({
    queryKey: ["appDetails", appId],
    queryFn: async () => {
      const response = await axiosInstance.get<AppDetailsDTO>(`/app/${appId}`);
      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken && !!appId,
  });
};
