import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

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
      const response = await axiosInstance.post<CommentResponse>(
        `/app/${appId}/comment/add`,
        data
      );
      return response.data;
    },
  });
};
