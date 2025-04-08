import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

interface CheckTgLinkRequest {
  title: string;
  text: string;
}

interface CheckTgLinkResponse {
  needToPay: boolean;
}

export const useCheckTgLinkQuery = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<
    CheckTgLinkResponse,
    { error: string },
    CheckTgLinkRequest
  >({
    mutationKey: ["check-tg-link", authToken],
    mutationFn: async (data) => {
      if (!authToken) {
        throw new Error("Unauthorized or missing appId");
      }
      const payload = {
        title: data.title,
        text: data.text,
      };
      const response = await catalogAxiosInstance.post<CheckTgLinkResponse>(
        "/app/comment/check_tg_link",
        payload
      );

      return response.data;
    },
  });
};
