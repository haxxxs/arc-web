import { useCallback } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { DetailPage } from "@arc/ui/features/catalog/detail-page";

import { useApp } from "@/api/catalog/useApp";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { PageLoader } from "@/components/Loader";

export const CatalogDetail: React.FC = () => {
  const { id } = useParams();

  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();

  const { data, isLoading } = useApp(id);

  const appOpeningHandler = useCallback(
    (url: string) => {
      if (isTma) {
        utils.openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma, utils],
  );

  const onDisabledRatingCategoryClick = useCallback(() => {
    toast.error("Custom categories coming soon!", { icon: null });
  }, []);

  if (isLoading) return <PageLoader />;

  return (
    data && (
      <DetailPage
        app={data}
        onDisabledRatingCategoryClick={onDisabledRatingCategoryClick}
        onResourceClick={appOpeningHandler}
      />
    )
  );
};
