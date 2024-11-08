import { useCallback } from "react";
import { useParams } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { DetailPage } from "@arc/ui/features/catalog/detail-page";

import { useAppDetails } from "@/api/architecton/useAppDetails";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { PageLoader } from "@/components/Loader";

export const CatalogDetail: React.FC = () => {
  const { id } = useParams();

  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();

  const { data, isLoading } = useAppDetails(id!);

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

  if (isLoading) return <PageLoader />;

  return data && <DetailPage app={data} onResourceClick={appOpeningHandler} />;
};
