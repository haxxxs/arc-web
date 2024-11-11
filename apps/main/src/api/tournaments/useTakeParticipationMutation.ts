import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import tournamentsAxiosInstance from "@/api/tournaments";
import { authTokenAtom } from "@/atoms/user";

interface RequestBody {
  game_id: string;
}

export const useTakeParticipationMutation = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation({
    mutationFn: async (gameId: string) => {
      if (!authToken) {
        throw new Error("No auth token");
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
    onError: () => {
      toast.error("Tournament service error. Unable to participate. Please try again later", {
        id: "take-participation-error",
      });
    },
  });
};
