import { useQuery } from "@tanstack/react-query";

import { useTonWallet } from "@arc/sdk";

import axiosInstance from "../architecton";

type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };
export type XOR<T, U> = T | U extends object ? (Without<T, U> & U) | (Without<U, T> & T) : T | U;

export interface NFTAttribute {
  traitType: string;
  value: string;
}
export interface NFTCollection {
  name: string;
  description: string;
  attributes: NFTAttribute[];
  url: string;
}

export interface NFTDetail {
  ownerAddress: string;
  ownerUrl: string;
  nftAddress: string;
  nftUrl: string;
}

export interface NFTMetaDTO {
  address: string;
  verified: boolean;
  name: string;
  description: string;
  image: string;
  trust: string;
  collection: NFTCollection;
  details: NFTDetail;
}

export interface NFTDTO {
  type: string;
  meta: NFTMetaDTO;
}

const mockNfts = {
  nfts: [
    {
      type: "nft",
      meta: {
        address: "EQDZK2J2TBUjatRd7s6s1MtZbQnibKLwo8H4iTGg650UmeCR",
        verified: true,
        name: "🔐LockBox #67 (open unboxton.com)",
        description:
          "You received LockBox for activity TON Blockchain\n 1️⃣ Go to UNBOXTON܂COM\n 2️⃣ Swap LockBox to reward\n3️⃣ Done! Hope you will get a valuable reward. The biggest prize in the box is 17500 TON💎",
        image: "https://unboxton4.pages.dev/nft/items1.png",
        trust: "whitelist",
        collection: {
          name: "Collection Name",
          description: "Collection Description",
          attributes: [
            { traitType: "Sticker", value: "Oil" },
            { traitType: "Skin", value: "Vertical Gradient" },
            { traitType: "Background", value: "Earth" },
            { traitType: "Skin", value: "Vertical" },
          ],
          url: "collectionUrl",
        },
        details: {
          ownerAddress: "Owner Adress",
          ownerUrl: "ownerUrl",
          nftAddress: "NFT Address",
          nftUrl: "nftUrl",
        },
      },
    },
    {
      type: "nft",
      meta: {
        address: "EQCnTyrmD5T4zkeIFCoV5fsMiAusBPHwdzeb-t4FOOT7enEH",
        verified: false,
        name: "250.000 $NOT Voucher #512",
        description: "Voucher 250.000 $NOT",
        image: "https://unboxton4.pages.dev/nft/items1.png",
        trust: "blacklist",
        collection: {
          name: "Collection Name",
          description: "Collection Description",
          attributes: [
            { traitType: "Sticker", value: "Oil" },
            { traitType: "Skin", value: "Vertical Gradient" },
            { traitType: "Background", value: "Earth" },
            { traitType: "Skin", value: "Vertical" },
          ],
          url: "collectionUrl",
        },
        details: {
          ownerAddress: "Owner Adress",
          ownerUrl: "ownerUrl",
          nftAddress: "NFT Address",
          nftUrl: "nftUrl",
        },
      },
    },
  ],
};

export const useNFTs = () => {
  const wallet = useTonWallet();

  return useQuery<{ nfts: NFTDTO[] } | undefined>({
    queryKey: ["market-nfts", wallet],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get<{ nfts: NFTDTO[] }>(`/accounts/${wallet?.address}/nfts`, {
          params: { limit: 100, offset: 0 },
        });
        return response.data;
      } catch {
        return mockNfts;
      }
    },
  });
};
