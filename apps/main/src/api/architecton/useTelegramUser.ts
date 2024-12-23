import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";

import axiosInstance from "@/api/architecton";

export interface TelegramUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  type: string;
  bio: string;
  photo_url: string;
}

export const useTelegramUser = (username: string) => 
  useQuery<TelegramUser>({
    queryKey: ["telegramUser", username],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get<TelegramUser>("/stars/tg_user", {
          params: { username }
        });
        return response.data;
      } catch (error) {
        console.error(error);
        toast.error("Failed to fetch Telegram user");
        
        return {} as TelegramUser;
      }
    },
    staleTime: 300000,
    gcTime: 3600000,
  });
