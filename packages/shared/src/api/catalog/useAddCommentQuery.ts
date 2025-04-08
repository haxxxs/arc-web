import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import toast from "react-hot-toast";

import { authTokenAtom } from "@/atoms/user";
import axiosInstance from "@/api/catalog";

interface AddCommentRequest {
  title: string;
  text: string;
  tgName: string;
  tgId: number;
}

interface CommentResponse extends AddCommentRequest {
  isVisible: boolean;
  appId: string;
  createdAt: string;
  modifiedAt: string;
}

export const useAddCommentQuery = (appId?: string) => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<CommentResponse, { error: string }, AddCommentRequest>({
    mutationKey: ["add-comment", appId, authToken],
    mutationFn: async (data) => {
      if (!authToken || !appId) {
        throw new Error("Unauthorized or missing appId");
      }

      try {
        const response = await axiosInstance.post<CommentResponse>(
          `/app/comment/add`,
          data,
          {
            params: {
              app_id: appId,
            },
          }
        );
        return response.data;
      } catch (error) {
        console.error("Failed to add comment:", error);
        toast.error("Failed to add your comment");
        throw error;
      }
    },
  });
};
