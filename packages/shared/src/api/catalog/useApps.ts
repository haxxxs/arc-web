import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

export interface GameListItemDTO {
  icon: string;
  id: string;
  isPartner: boolean;
  title: string;
  subtitle: string;
  rating: number;
  date?: number;
  slug: string;
}

export interface GameCategoryType<T> {
  title: string;
  id: string;
  apps: T;
}

export type GameListType<G> = GameCategoryType<G>[];

export interface MarketingItemDTO {
  id: string;
  image: string;
  url: string;
  title: string;
}

export interface AppsResponse {
  categories: GameListType<GameListItemDTO[]>;
  marketings: MarketingItemDTO[];
}

export interface UseAppsOptions {
  search?: string;
  categoryId?: string;
  enabled?: boolean;
}

export const useApps = ({
  search = "",
  categoryId,
  enabled = true,
}: UseAppsOptions = {}) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<AppsResponse>({
    queryKey: ["catalog/apps", search, categoryId],
    queryFn: async () => {
      const response = await catalogAxiosInstance.get<AppsResponse>("/apps", {
        params: { search, categoryId },
      });
      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken && enabled,
  });
};
