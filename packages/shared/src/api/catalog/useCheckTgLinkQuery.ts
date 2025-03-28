import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

interface CheckTgLinkRequest {
  link: string;
}

interface CheckTgLinkResponse {
  needToPay: boolean;
}

export const useCheckTgLinkQuery = (appId?: string) => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<CheckTgLinkResponse, { error: string }, CheckTgLinkRequest>({
    mutationKey: ["check-tg-link", appId, authToken],
    mutationFn: async (data) => {
      if (!authToken || !appId) {
        throw new Error("Unauthorized or missing appId");
      }

      const response = await catalogAxiosInstance.post<CheckTgLinkResponse>(
        `/app/${appId}/comment/check_tg_link`,
        null,
        {
          params: {
            link: data.link
          }
        }
      );

      return response.data;
    },
  });
};
