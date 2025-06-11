import { memo, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { formatFromNano } from "@arc/shared/utils/format";
import { VerifiedIcon } from "@arc/ui/icons/verified";
import { Image } from "@arc/ui/image";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";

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

interface AssetItemProps {
  type: "native" | "jetton";
  address: string;
  nanoBalance: string;
  isVerified: boolean;
  filterValue?: string;
}

export const AssetItem = memo(({ type, address, nanoBalance, filterValue, isVerified }: AssetItemProps) => {
  const navigate = useNavigate();
  const { assetName, assetIcon, priceUsd, fullPriceUsd, isLoading, isError, amount } = useAssetInfo({
    type,
    address,
    nanoBalance,
  });

  if (isLoading) return <SkeletonListItem />;

  if (isError) return null;

  if (filterValue && !assetName?.toLowerCase().includes(filterValue.toLowerCase())) return null;

  return (
    <ListItem
      leftBottomText={`$ ${priceUsd}`}
      leftIcon={<Image alt={assetName || ""} className="h-11 w-11 rounded-full" src={assetIcon || ""} />}
      leftTopText={
        <div className="words-break break-all font-medium">
          <div className="flex items-center gap-1">
            <div>{assetName}</div>
            {isVerified && <VerifiedIcon className="h-4 w-4" />}
          </div>
        </div>
      }
      rightBottomText={`$ ${fullPriceUsd}`}
      rightTopText={<p className="font-medium">{amount}</p>}
      withSeparator
      onClick={() => navigate(`${AppRoute.send}?assetAddress=${encodeURIComponent(type === "native" ? NATIVE_TON_ADDRESS : address)}`)}
    />
  );
});

AssetItem.displayName = "AssetItem";
