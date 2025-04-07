import { useLayoutEffect } from "react";

import { SCROLL_CONTAINER_ID } from "@arc/shared/constants/ui";
import { useCatalogScrollPosition } from "../hooks/useCatalogScrollPosition";

interface ScrollToTopOnMountProps {
  skip?: boolean;
}

export const ScrollToTopOnMount = ({ skip = false }: ScrollToTopOnMountProps) => {
  const { shouldPreventScrollToTop } = useCatalogScrollPosition();

  useLayoutEffect(() => {
    if (skip || shouldPreventScrollToTop()) {
      return;
    }

    const scrollContainer = document.getElementById(SCROLL_CONTAINER_ID);
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [skip, shouldPreventScrollToTop]);

  return null;
};
