import { useAllNFTs } from "@arc/shared/api/architecton/useInfinityNFTs";
import { Image } from "@arc/ui/image";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";
import { Skeleton } from "@arc/ui/skeleton";

const skeltonItems = Array.from({ length: 3 }, (_, index) => index);

export const NFTList = ({ onClick, walletAddress }: { onClick: (address: string) => void; walletAddress?: string }) => {
  const { data: allNFTs, isLoading } = useAllNFTs(walletAddress);

  if (isLoading)
    return (
      <List>
        {skeltonItems.map((item) => (
          <ListItem
            key={item}
            leftBottomText={<Skeleton className="m-0.5 w-20" rounded="lg" size="subhead" />}
            leftIcon={<Skeleton className="h-[46px] w-[46px] rounded-xl" />}
            leftTopText={<Skeleton className="m-0.5 w-32" rounded="lg" size="headline" />}
            withSeparator
          />
        ))}
      </List>
    );

  if (!allNFTs?.length) return <div className="text-text-secondary mb-4">Nothing found</div>;

  return (
    <List>
      {allNFTs?.map((nft) => (
        <ListItem
          key={nft.meta?.address}
          leftBottomText={nft.meta.collection.name}
          leftIcon={<Image alt={nft.meta?.name} className="h-[46px] w-[46px] rounded-xl" src={nft.meta.image} />}
          leftTopText={nft.meta?.name}
          withSeparator
          onClick={() => onClick(nft.meta?.address)}
        />
      ))}
    </List>
  );
};
