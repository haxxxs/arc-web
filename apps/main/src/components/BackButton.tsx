import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { backButton as bb, init } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { AppRoute } from "@/constants/routes";
import { useCatalogScrollPosition } from "@/hooks/useCatalogScrollPosition";

const backButtonExclude: string[] = [
  AppRoute.wallet,
  AppRoute.catalog,
  AppRoute.news,
  AppRoute.market,
  AppRoute.settings,
  AppRoute.welcome,
];

const BackButtonTMA = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { scrollPosition, isInCatalogRelatedPage, setScrollToPosition } = useCatalogScrollPosition();
  init();
  bb.mount();

  const handleBackClick = useCallback(() => {
    if (isInCatalogRelatedPage() && scrollPosition > 0) {
      setScrollToPosition(scrollPosition);
    }
    navigate(-1);
  }, [scrollPosition, isInCatalogRelatedPage, navigate, setScrollToPosition]);


  useEffect(() => {
    bb.hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!backButtonExclude.includes(location.pathname)) {
      bb.onClick(handleBackClick);
      bb.show();
    } else {
      bb.hide();
    }

    return () => {
      bb.offClick(handleBackClick);
    };
  }, [handleBackClick, bb, location.pathname]);

  return null;
};

const BackButton = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  if (isTma) return <BackButtonTMA />;

  return null;
};

export default BackButton;
