import { useQuery } from "@tanstack/react-query";

import titanAxiosInstance from ".";

export const useTitanTokens = () =>
  useQuery<string[]>({
    queryKey: ["titan-tokens"],
    queryFn: async () => {
      const response = await titanAxiosInstance.get<string[]>(`/tokens`);

      return response.data;
    },
  });
