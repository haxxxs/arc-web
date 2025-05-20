import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useWalletAssets } from "@arc/shared/hooks/useWalletAssets";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";
import { serializeSendParams } from "@/utils/serialize";
import { VerifiedIcon } from "@arc/ui/assets/icons/verified";

export const ChooseAsset = ({ toAddress, amount }: { toAddress?: string; amount?: string }) => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const { assets } = useWalletAssets();

  return (
    <>
      <h1 className="text-title-1 text-text my-4 font-medium">{t("SEND.CHOOSE_ASSET")}</h1>
      <List className={assets.length <= 1 ? "p-0" : "pt-1"}>
        {assets.map((asset) => (
          <ListItem
            key={asset.address}
            leftBottomText={asset.balance}
            leftIcon={<img alt={asset.name} className="h-11 w-11 rounded-full" src={asset.image} />}
            leftTopText={
              <div className="flex items-center gap-1">
                <p className="words-break break-all font-medium">{asset.symbol}</p>
                {asset.verified && <VerifiedIcon className="h-4 w-4 text-primary" />}
              </div>
            }
            withSeparator
            onClick={() => {
              navigate(`${AppRoute.send}${serializeSendParams({ assetAddress: asset.address, toAddress, amount })}`);
            }}
          />
        ))}
      </List>
    </>
  );
};
