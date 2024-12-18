import { GlobalSearchIcon } from "@/assets/icons/global-search";
import { Box } from "@/primitives/box";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { Section } from "@/primitives/section";
import { cn } from "@/utils/cn";

import { type NFTAttribute, type NFTDTO } from "../market/types";

export const NftDetailPage: React.FC<{
  nft?: NFTDTO;
  onSendClick: (address?: string) => void;
  onBrowseClick: (address?: string) => void;
  onOwnerClick: (url?: string) => void;
  onNFTClick: (url?: string) => void;
}> = ({ nft, onSendClick, onBrowseClick, onOwnerClick, onNFTClick }) => {
  if (!nft) {
    return <Box className="p-4">NFT not found</Box>;
  }

  return (
    <>
      <Section className="pb-4">
        <Box className="flex h-fit flex-col gap-1 rounded-2xl">
          <img alt="" className="w-full rounded-t-2xl object-contain" src={nft.meta?.image} />
          <div className="flex flex-col">
            <div className="flex flex-col gap-1 border-b border-b-black/5 px-4 pb-3 pt-2 dark:border-b-white/5">
              <div className="text-title-2">{nft.meta?.name}</div>
              <div className="text-text-secondary text-subhead tracking-[0.2px]">{nft.meta?.description}</div>
            </div>
            <div className="flex flex-col gap-1 px-4 py-3">
              <div className="text-headline">{nft.meta?.name}</div>
              <div className="text-text-secondary text-subhead tracking-[0.2px]">{nft.meta?.description}</div>
            </div>
          </div>
        </Box>
        <div className="flex flex-col gap-2 py-2">
          <button
            className="bg-accent text-headline flex w-full flex-1 flex-col items-center justify-center rounded-2xl pb-2 pt-3 text-white disabled:opacity-50"
            type="button"
            onClick={() => onSendClick(nft.meta?.address)}
          >
            Send NFT
          </button>
          <button
            className="border-accent text-accent text-headline flex flex-row items-center justify-center gap-1 rounded-2xl border px-6 py-2"
            type="button"
            onClick={() => onBrowseClick(nft.meta?.address)}
          >
            <GlobalSearchIcon className="stroke-accent h-6 w-6" />
            <span>Browse Asset</span>
          </button>
        </div>
      </Section>
      <Section
        rightButton={
          <button className="text-accent text-headline" type="button">
            See All
          </button>
        }
        title="Attributes"
        onRightButtonClick={() => {}}
      >
        <HorizontalScroller<NFTAttribute[]>
          className="-left-4 w-screen"
          items={[
            [
              { traitType: "Sticker", value: "Oil" },
              { traitType: "Skin", value: "Vertical Gradient" },
              { traitType: "Background", value: "Earth" },
              { traitType: "Skin", value: "Vertical" },
            ],
          ]}
          renderItem={({ item: page, isSnapPoint }) => (
            <div
              key="nft-attributes"
              className={cn(
                "flex flex-shrink-0 items-start justify-center gap-2 pl-4 last:pr-4",
                isSnapPoint && "snap-start",
              )}
            >
              {page.map((attribute) => (
                <Box key={`${attribute.traitType}_${attribute.value}`} className="my-0 rounded-xl px-3 py-1">
                  <div className="text-caption-3 text-text-secondary">{attribute.traitType}</div>
                  <div className="text-base">{attribute.value}</div>
                </Box>
              ))}
            </div>
          )}
          showDots={false}
        />
      </Section>
      <Section title="Details">
        <Box className="my-0 mb-3">
          <div className="flex items-center justify-between border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
            <div>Owner</div>
            {(nft.meta?.details?.ownerAddress && (
              <button className="text-accent" type="button" onClick={() => onOwnerClick(nft.meta?.details?.ownerUrl)}>
                {`${nft.meta.details.ownerAddress.slice(0, 4)}...${nft.meta.details.ownerAddress.slice(nft.meta.details.ownerAddress.length - 6)}`}
              </button>
            )) ||
              "--"}
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div>Contract Address</div>
            {(nft.meta?.details?.nftAddress && (
              <button className="text-accent" type="button" onClick={() => onNFTClick(nft.meta?.details?.nftUrl)}>
                {`${nft.meta.details.nftAddress.slice(0, 4)}...${nft.meta.details.nftAddress.slice(nft.meta.details.nftAddress.length - 4)}`}
              </button>
            )) ||
              "--"}
          </div>
        </Box>
      </Section>
    </>
  );
};
