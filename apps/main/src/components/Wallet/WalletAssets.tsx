import type { Asset } from "@arc/shared/api/architecton/useAssets";

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useAssets } from "@arc/shared/api/architecton/useAssets";
import { List } from "@arc/ui/list";

import { AppRoute } from "@/constants/routes";
import { SkeletonListItem } from "../Skeleton/ListItem";
import { AssetItem } from "./WalletAssetItem";

interface WalletAssetsProps {
  address?: string;
}

const assetsSortingOrders = [
  null,
  "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
  "EQBXRdZTk5P49mL0nOYfDR1VR33N3sPUgB7PNQMaj6DhxOJH",
  "EQAj1qW6WZTd7sd33Uk48O3TqxNPMjYrgwRHAcBM8RcQCQAD",
];

export const WalletAssets = ({ address }: WalletAssetsProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation("wallet");
  const { data: assetsList, isLoading } = useAssets();

  const assets = useMemo(() => {
    if (assetsList) {
      const list = assetsSortingOrders.map((sortingAddress: string | null) =>
        sortingAddress === null
          ? assetsList.find((asset) => asset.asset.type === "native")
          : assetsList.find((asset) => asset.asset.address === sortingAddress),
      );
      const uniqueList = new Set([...list.filter((asset) => asset !== undefined)].concat([...assetsList]));
      return [...uniqueList];
    }
    return [] satisfies Asset[];
  }, [assetsList]);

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

      {assets.length === 0 && <div className="text-text-secondary">{t("ASSETS.EMPTY")}</div>}

      <List
        className={assets.length <= 1 ? "p-0" : undefined}
        expandText={t("ASSETS.SEE_ALL")}
        onExpand={() => {
          navigate(AppRoute.assets);
        }}
      >
        {assets.slice(0, 4).map((asset) => (
          <AssetItem
            key={asset.address}
            address={asset.asset.address}
            isVerified={asset.verified}
            nanoBalance={asset.balance}
            type={asset.asset.type}
          />
        ))}
      </List>
    </div>
  );
};
