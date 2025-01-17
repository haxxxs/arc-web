import { GlobalSearchIcon } from "@/assets/icons/global-search";
import { Box } from "@/features/market/components/box";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { Image } from "@/primitives/image";
import { Section } from "@/primitives/section";
import { cn } from "@/utils/cn";

import { type NFTAttribute, type NFTDTO } from "../market/types";

export const NftDetailPage: React.FC<{
  nft?: NFTDTO;
  parsedAddresses?: { ownerAddress: string; nftAddress: string };
  onSendClick: (address?: string) => void;
  onBrowseClick: (address?: string) => void;
  onOwnerClick: (url?: string) => void;
  onNFTClick: (url?: string) => void;
}> = ({ nft, parsedAddresses, onSendClick, onBrowseClick, onOwnerClick, onNFTClick }) => {
  if (!nft) {
    return <Box className="p-4">NFT not found</Box>;
  }

  return (
    <>
      <Section className="pb-4">
        <Box className="flex h-fit flex-col gap-1 rounded-2xl">
          <Image
            alt={nft.meta?.collection.name}
            className="w-full rounded-t-2xl object-contain"
            src={nft.meta?.image}
          />

          <div className="flex flex-col">
            <div className="flex flex-col gap-1 border-b border-b-black/5 px-4 pb-3 pt-2 last:border-b-0 dark:border-b-white/5">
              <div className="text-title-2">{nft.meta?.name}</div>
              <div className="text-text-secondary text-subhead tracking-[0.2px]">{nft.meta?.description}</div>
            </div>
            {nft.meta?.collection?.description && (
              <div className="flex flex-col gap-1 px-4 py-3">
                <div className="text-headline">About Collection</div>
                <div className="text-text-secondary text-subhead tracking-[0.2px]">
                  {nft.meta?.collection.description}
                </div>
              </div>
            )}
          </div>
        </Box>
        <div className="flex flex-col gap-2 py-2">
          <button
            className="bg-accent text-headline flex w-full flex-1 flex-col items-center justify-center rounded-2xl py-3.5 text-white opacity-50"
            type="button"
            onClick={() => onSendClick(nft.meta?.address)}
          >
            Send NFT
          </button>
          <button
            className="border-accent text-accent text-headline flex flex-row items-center justify-center gap-1 rounded-2xl border px-6 py-2.5"
            type="button"
            onClick={() => onBrowseClick(nft.meta?.address)}
          >
            <GlobalSearchIcon className="stroke-accent h-6 w-6" />
            <span>Browse Asset</span>
          </button>
        </div>
      </Section>

      <Section title="Attributes" onRightButtonClick={() => {}}>
        {nft.meta.collection?.attributes.length ? (
          <HorizontalScroller<NFTAttribute[]>
            className="-left-4 w-screen"
            items={[nft.meta.collection?.attributes]}
            renderItem={({ item: page, isSnapPoint }) => (
              <div
                key="nft-attributes"
                className={cn(
                  "flex flex-shrink-0 items-start justify-center gap-2 pl-4 last:pr-4",
                  isSnapPoint && "snap-start",
                )}
              >
                {page?.map((attribute) => (
                  <Box key={`${attribute.traitType}_${attribute.value}`} className="my-0 rounded-xl px-3 py-1">
                    <div className="text-caption-3 text-text-secondary">{attribute.traitType}</div>
                    <div className="text-base">{attribute.value}</div>
                  </Box>
                ))}
              </div>
            )}
            showDots={false}
          />
        ) : (
          <Box className="p-4">Attributes not found</Box>
        )}
      </Section>

      <Section title="Details">
        <Box className="my-0 mb-3">
          <div className="flex items-center justify-between border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
            <div>Owner</div>
            {(parsedAddresses && (
              <button className="text-accent" type="button" onClick={() => onOwnerClick(nft.meta?.details?.ownerUrl)}>
                {`${parsedAddresses.ownerAddress.slice(0, 4)}...${parsedAddresses.ownerAddress.slice(parsedAddresses.ownerAddress.length - 6)}`}
              </button>
            )) ||
              "--"}
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div>Contract Address</div>
            {(parsedAddresses && (
              <button className="text-accent" type="button" onClick={() => onNFTClick(nft.meta?.details?.nftUrl)}>
                {`${parsedAddresses.nftAddress.slice(0, 4)}...${parsedAddresses.nftAddress.slice(parsedAddresses.nftAddress.length - 4)}`}
              </button>
            )) ||
              "--"}
          </div>
        </Box>
      </Section>
    </>
  );
};
