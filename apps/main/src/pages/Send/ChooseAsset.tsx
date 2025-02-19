import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useWalletAssets } from "@arc/shared/hooks/useWalletAssets";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { SkeletonListItem } from "@/components/Skeleton/ListItem";
import { AppRoute } from "@/constants/routes";
import { serializeSendParams } from "@/utils/serialize";

export const ChooseAsset = ({ toAddress, amount }: { toAddress?: string; amount?: string }) => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const { assets, isLoading } = useWalletAssets(activeWallet?.address);

  return (
    <>
      <h1 className="text-title-1 text-text my-4 font-medium">{t("SEND.CHOOSE_ASSET")}</h1>
      <List className={assets.length <= 1 ? "p-0" : "pt-1"}>
        {isLoading ? (
          <>
            <SkeletonListItem />
            <SkeletonListItem />
            <SkeletonListItem />
          </>
        ) : (
          assets.map((asset) => (
            <ListItem
              key={asset.address}
              leftBottomText={asset.balance}
              leftIcon={<img alt={asset.name} className="h-11 w-11 rounded-full" src={asset.image} />}
              leftTopText={<p className="words-break break-all font-medium">{asset.symbol}</p>}
              withSeparator
              onClick={() => {
                navigate(`${AppRoute.send}${serializeSendParams({ assetAddress: asset.address, toAddress, amount })}`);
              }}
            />
          ))
        )}
      </List>
    </>
  );
};
