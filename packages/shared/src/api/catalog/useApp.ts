import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

interface Resource {
  type: "telegram" | "jetton" | "website";
  title: string;
  icon: string;
}

export interface AppDTO {
  id: string;
  title: string;
  commentAlreadyLeaved: boolean;
  subtitle: string;
  isPartner: boolean;
  icon: string;
  description: string;
  categoryId: string;
  url: string;
  gallery: string[];
  resources: Resource[];
  ratings: {
    numberOfVotes: number;
  };
  slug: string;
}

export const useApp = (idOrSlug?: string, tgId?: number) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<AppDTO>({
    queryKey: ["catalog/app", idOrSlug, tgId],
    queryFn: async () => {
      const response = await catalogAxiosInstance.get<AppDTO>(
        `/app/${idOrSlug}`,
        {
          params: {
            tg_id: tgId,
          },
        }
      );
      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken && !!idOrSlug && !!tgId,
  });
};
