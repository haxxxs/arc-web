import { memo, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { useAssetsList } from "@/api/deDust/useAssetsList";
import { useAssetDetails } from "@/api/stonFi/useAssetDetails";
import { AppRoute } from "@/constants/routes";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { formatFromNano } from "@/utils/format";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { SkeletonListItem } from "../Skeleton/ListItem";

const useAssetInfo = ({
  type,
  address,
  nanoBalance,
}: {
  type: "native" | "jetton";
  address: string;
  nanoBalance: string;
}) => {
  const { formatTokenValue, formatCurrency } = useFormatter();
  const { data, isLoading, isError } = useAssetDetails(type === "native" ? NATIVE_TON_ADDRESS : address);
  const assetName = data?.asset.symbol || data?.asset.display_name;
  const priceUsd = data?.asset.third_party_price_usd || data?.asset.dex_usd_price;
  const assetIcon = data?.asset.image_url;

  const balance = useMemo(() => {
    if (!data || isError || isLoading) return undefined;

    const numBalance = formatFromNano(nanoBalance, data.asset.decimals);

    return numBalance.toString();
  }, [nanoBalance, data, isError, isLoading]);

  const fullPriceUsd = useMemo(() => {
    if (!balance || !data || isError || isLoading || !priceUsd) return undefined;

    const numPriceUsd = Number(priceUsd);
    const numBalance = Number(balance);

    return Number(numPriceUsd * numBalance);
  }, [priceUsd, balance, data, isError, isLoading]);

  return {
    assetName,
    assetIcon,
    priceUsd: formatCurrency(Number(priceUsd)),
    fullPriceUsd: formatCurrency(fullPriceUsd),
    amount: formatTokenValue(Number(balance)),

    isLoading,
    isError,
  };
};

// ---------------------------------------------------------------------------------------------------------------------

interface AssetItemProps {
  type: "native" | "jetton";
  address: string;
  nanoBalance: string;
}

const AssetItem = memo(({ type, address, nanoBalance }: AssetItemProps) => {
  const navigate = useNavigate();
  const { assetName, assetIcon, priceUsd, fullPriceUsd, isLoading, isError, amount } = useAssetInfo({
    type,
    address,
    nanoBalance,
  });

  if (isLoading) return <SkeletonListItem />;

  if (isError) return null;

  return (
    <ListItem
      leftBottomText={`$ ${priceUsd}`}
      leftIcon={<img alt={assetName} className="h-11 w-11 rounded-full" src={assetIcon} />}
      leftTopText={<p className="words-break break-all font-medium">{assetName}</p>}
      rightBottomText={`$ ${fullPriceUsd}`}
      rightTopText={<p className="font-medium">{amount}</p>}
      withSeparator
      onClick={() => navigate(`${AppRoute.send}?assetAddress=${type === "native" ? NATIVE_TON_ADDRESS : address}`)}
    />
  );
});

AssetItem.displayName = "AssetItem";

// ---------------------------------------------------------------------------------------------------------------------
interface WalletAssetsProps {
  address?: string;
}

export const WalletAssets = ({ address }: WalletAssetsProps) => {
  const { t } = useTranslation("wallet");
  const { data: assetsList, isLoading } = useAssetsList(address);

  if (isLoading)
    return (
      <div className="mb-6">
        <h3 className="text-title-1 text-text mb-2 font-medium">{t("ASSETS.TITLE")}</h3>
        <List>
          <SkeletonListItem />
          <SkeletonListItem />
          <SkeletonListItem />
        </List>
      </div>
    );

  if (!address || !assetsList) return null;

  return (
    <div className="mb-6">
      <h3 className="text-title-1 text-text mb-2 font-medium">{t("ASSETS.TITLE")}</h3>

      {assetsList.length === 0 && <div className="text-text-secondary">{t("ASSETS.EMPTY")}</div>}

      <List className={assetsList.length <= 1 ? "p-0" : undefined}>
        {assetsList.map((asset) => (
          <AssetItem
            key={asset.address}
            address={asset.asset.address}
            nanoBalance={asset.balance}
            type={asset.asset.type}
          />
        ))}
      </List>
    </div>
  );
};
