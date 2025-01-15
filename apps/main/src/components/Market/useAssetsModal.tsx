import { useCallback, useState } from "react";

import { useTranslation } from "@arc/i18n";
import { AssetsModal } from "@arc/ui/features/market/assets-modal";

import { useMultiAssetDetails } from "@/api/stonFi/useAssetDetails";

// TODO: вынести в отдельный слой common types? вместе с utils, atoms, queries, etc? -----------------------------------

export const AssetTypes = {
  JETTON: "jetton",
  NFT: "nft",
} as const;

export type AssetType = (typeof AssetTypes)[keyof typeof AssetTypes];

export interface SelectedAsset {
  type: AssetType;
  address: string;
}

export type ModalMode = AssetType[];

// ---------------------------------------------------------------------------------------------------------------------

interface UseAssetsModalOptions {
  assetsAddresses: string[];
}

export const useAssetsModal = ({ assetsAddresses }: UseAssetsModalOptions) => {
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<ModalMode>();
  const [title, setTitle] = useState<string>(t("ASSETS.SELECT_ASSET"));

  const [assets, setAssets] = useState<string[]>(assetsAddresses);
  const [showResetButton, setShowResetButton] = useState(false);

  const [resolvePromise, setResolvePromise] = useState<((value: SelectedAsset | null) => void) | null>(null);

  // -------------------------------------------------------------------------------------------------------------------
  const queryResults = useMultiAssetDetails(assets);

  // -------------------------------------------------------------------------------------------------------------------

  const promptAsset = useCallback(
    <T extends ModalMode>({
      modeOverride,
      titleOverride,
      assetsOverride,
      showResetButtonOverride,
    }: {
      modeOverride?: T;
      titleOverride?: string;
      assetsOverride?: string[];
      showResetButtonOverride?: boolean;
    } = {}) => {
      if (modeOverride) setMode(modeOverride);
      if (titleOverride) setTitle(titleOverride);
      if (showResetButtonOverride) setShowResetButton(showResetButtonOverride);

      if (assetsOverride) setAssets(assetsOverride);
      if (!assetsOverride) setAssets(assetsAddresses);

      setIsOpen(true);

      return new Promise<SelectedAsset | null>((resolve) => {
        setResolvePromise(() => resolve);
      });
    },
    [assetsAddresses],
  );

  const handleSelectAsset = useCallback(
    async (selectedAsset: SelectedAsset | null) => {
      setIsOpen(false);

      if (resolvePromise) {
        resolvePromise(selectedAsset);
        setResolvePromise(null);
      }
    },
    [resolvePromise],
  );

  const handleClose = useCallback(() => {
    setResolvePromise(null);
    setIsOpen(false);
  }, []);

  const formattedAssets = queryResults
    .map((assetQuery) => {
      if (assetQuery.isSuccess && assetQuery.data) {
        return {
          type: AssetTypes.JETTON,
          address: assetQuery.data.asset.contract_address,
          name: assetQuery.data.asset.display_name,
          image: assetQuery.data.asset.image_url,
          isLoading: assetQuery.isLoading,
        };
      }

      return null;
    })
    .filter((asset) => asset !== null);

  const AssetsModalComponent = (
    <AssetsModal
      assets={formattedAssets}
      isOpen={isOpen}
      loaderComponent={<span />}
      mode={mode}
      showResetButton={showResetButton}
      title={title}
      onAssetSelect={handleSelectAsset}
      onClose={handleClose}
    />
  );

  return { promptAsset, AssetsModalComponent };
};
