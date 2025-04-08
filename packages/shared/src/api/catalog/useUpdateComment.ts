import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import toast from "react-hot-toast";

import { authTokenAtom } from "@/atoms/user";
import catalogAxiosInstance from "@/api/catalog";

interface UpdateCommentRequest {
  title: string;
  text: string;
}

export interface UpdateCommentResponse {
  title: string;
  text: string;
  tgName: string;
  tgId: number;
  id: string;
  isVisible: boolean;
  details?: string;
  appId: string;
  createdAt: string;
  modifiedAt: string;
}

export interface UseUpdateCommentOptions {
  appId?: string;
  tgId?: number;
  onSuccess?: (data: UpdateCommentResponse) => void;
  onError?: (error: Error) => void;
}

export const useUpdateComment = (options: UseUpdateCommentOptions = {}) => {
  const { appId, tgId, onSuccess, onError } = options;
  const authToken = useAtomValue(authTokenAtom);
  const queryClient = useQueryClient();

  return useMutation<UpdateCommentResponse, Error, UpdateCommentRequest>({
    mutationFn: async (data) => {
      if (!authToken || !appId || !tgId) {
        throw new Error(
          "Missing required parameters: auth token, app ID, or Telegram ID"
        );
      }

      try {
        const response =
          await catalogAxiosInstance.patch<UpdateCommentResponse>(
            `/app/comment/update`,
            data,
            {
              params: {
                app_id: appId,
                tg_id: tgId,
              },
            }
          );
        return response.data;
      } catch (error) {
        console.error("Failed to update comment:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      if (appId) {
        queryClient.invalidateQueries({
          queryKey: ["catalog/comments", appId],
        });

        queryClient.invalidateQueries({
          queryKey: ["catalog/app", appId],
        });
      }

      onSuccess?.(data);
    },
    onError: (error) => {
      console.error("Error updating comment:", error);
      onError?.(error);
      toast.error("Failed to update your comment");
    },
  });
};
