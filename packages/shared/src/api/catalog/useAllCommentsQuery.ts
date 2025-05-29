import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";
import catalogAxiosInstance from "@/api/catalog";

interface Comment {
  title: string;
  text: string;
  appId: string;
  createdAt: string;
  modifiedAt: string;
  isVisible: boolean;
  tgName: string;
  details?: string;
}

interface CommentsResponse {
  comments: Comment[];
  page: number;
  size: number;
  total: number;
  pages: number;
}

interface UseAllCommentsOptions {
  appId?: string;
  page?: number;
  size?: number;
}

export const useAllCommentsQuery = ({
  appId,
  page,
  size,
}: UseAllCommentsOptions = {}) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<CommentsResponse>({
    queryKey: ["catalog/comments", appId, page, size],
    queryFn: async () => {
      const response = await catalogAxiosInstance.get<CommentsResponse>(
        `app/comment/all`,
        {
          params: { app_id: appId, page, size },
        }
      );
      return response.data;
    },
    staleTime: 120000,
    gcTime: 300000,
    enabled: !!authToken && !!appId,
  });
};
