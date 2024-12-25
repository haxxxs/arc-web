import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";

import tournamentsAxiosInstance from "@/api/tournaments";
import { authTokenAtom } from "@/atoms/user";

export const useTakeParticipationMutation = () => {
  const authToken = useAtomValue(authTokenAtom);
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (gameId: string) => {
      if (!authToken) {
        throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
      }

      const response = await tournamentsAxiosInstance.post<string>(
        "/game_participation/take-participation",
        { game_id: gameId },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        },
      );

      return response.data;
    },
  });
};
