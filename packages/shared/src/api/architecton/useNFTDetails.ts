import { useQuery } from "@tanstack/react-query";

import axiosInstance from ".";
import { type NFTDTO } from "./useInfinityNFTs";

const fetchNFTDetails = async (assetAddress: string) => {
  const response = await axiosInstance.get<NFTDTO>(`/accounts/${assetAddress}/nft`);
  return response.data;
};

export const useNFTDetails = (nftAddress: string) =>
  useQuery({
    queryKey: ["nftDetails", nftAddress],
    queryFn: async () => fetchNFTDetails(nftAddress),
    enabled: !!nftAddress,
    staleTime: 120000,
    gcTime: 300000,
    retry: 1,
  });
