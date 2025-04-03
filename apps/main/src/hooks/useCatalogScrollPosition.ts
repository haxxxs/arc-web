import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useAtom } from "jotai";

import { SCROLL_CONTAINER_ID } from "@arc/shared/constants/ui";
import { catalogScrollPositionAtom } from "@/atoms/ui";
import { CatalogRoute } from "@/constants/routes";

export const useCatalogScrollPosition = () => {
  const location = useLocation();
  const [scrollPosition, setScrollPosition] = useAtom(catalogScrollPositionAtom);

  const getScrollContainer = useCallback(() => document.getElementById(SCROLL_CONTAINER_ID), []);

  const getCurrentScrollPosition = useCallback(() => {
    const scrollContainer = getScrollContainer();
    return scrollContainer ? scrollContainer.scrollTop : 0;
  }, [getScrollContainer]);

  const setScrollToPosition = useCallback((position: number) => {
    const scrollContainer = getScrollContainer();
    if (scrollContainer && position > 0) {
      setTimeout(() => {
        scrollContainer.scrollTop = position;
      }, 0);
    }
  }, [getScrollContainer]);

  const saveScrollPosition = useCallback(() => {
    const currentScrollPosition = getCurrentScrollPosition();
    if (currentScrollPosition > 0) {
      setScrollPosition(currentScrollPosition);
    }
  }, [getCurrentScrollPosition, setScrollPosition]);

  const restoreScrollPosition = useCallback(() => {
    if (scrollPosition > 0) {
      setScrollToPosition(scrollPosition);
    }
  }, [scrollPosition, setScrollToPosition]);

  const isInCatalogRelatedPage = useCallback(() => Object.values(CatalogRoute).some((route) => 
      location.pathname.startsWith(route)
    ), [location.pathname]);

  return {
    scrollPosition,
    saveScrollPosition,
    restoreScrollPosition,
    getCurrentScrollPosition,
    setScrollToPosition,
    isInCatalogRelatedPage
  };
};
