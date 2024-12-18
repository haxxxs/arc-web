/* eslint-disable import/order */

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTonWallet } from "@arc/sdk";

import { authTokenAtom } from "@/atoms/user";

import axiosInstance from ".";
import { type NFTDTO } from "../market/useNFTs";

export const mockInfinityNfts = {
  page: 1,
  pages: 1,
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
          ownerAddress: "UQCuqXYo2J8SYjSUgnnTdRxR4qRTtfEs7JaC3_U0o5M1kbxB",
          ownerUrl: "https://tonviewer.com/UQCuqXYo2J8SYjSUgnnTdRxR4qRTtfEs7JaC3_U0o5M1kbxB",
          nftAddress: "EQCnTyrmD5T4zkeIFCoV5fsMiAusBPHwdzeb-t4FOOT7enEH",
          nftUrl: "https://tonviewer.com/EQCnTyrmD5T4zkeIFCoV5fsMiAusBPHwdzeb-t4FOOT7enEH?section=nft",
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
          ownerAddress: "UQCuqXYo2J8SYjSUgnnTdRxR4qRTtfEs7JaC3_U0o5M1kbxB",
          ownerUrl: "https://tonviewer.com/UQCuqXYo2J8SYjSUgnnTdRxR4qRTtfEs7JaC3_U0o5M1kbxB",
          nftAddress: "EQCnTyrmD5T4zkeIFCoV5fsMiAusBPHwdzeb-t4FOOT7enEH",
          nftUrl: "https://tonviewer.com/EQCnTyrmD5T4zkeIFCoV5fsMiAusBPHwdzeb-t4FOOT7enEH?section=nft",
        },
      },
    },
  ],
};

export const useInfinityNFTs = () => {
  const wallet = useTonWallet();
  const authToken = useAtomValue(authTokenAtom);

  return useInfiniteQuery<{ nfts: NFTDTO[]; page: number; pages: number } | undefined>({
    queryKey: ["wallet-nfts", authToken],
    queryFn: async ({ pageParam }) => {
      if (!authToken) {
        return;
      }
      try {
        const response = await axiosInstance.get<{ nfts: NFTDTO[]; page: number; pages: number }>(
          `/accounts/${wallet?.address}/nfts`,
          {
            params: { limit: 20, offset: 0, page: pageParam, size: 20 },
          },
        );

        return response.data;
      } catch {
        return mockInfinityNfts;
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (!lastPage) {
        return;
      }

      const { page, pages } = lastPage;

      const nextPage = page + 1;
      if (nextPage <= pages) {
        return nextPage;
      }

      return undefined;
    },
  });
};
