import { useLayoutEffect } from "react";

import { SCROLL_CONTAINER_ID } from "@arc/shared/constants/ui";

export const ScrollToTopOnMount = () => {
  useLayoutEffect(() => {
    const scrollContainer = document.getElementById(SCROLL_CONTAINER_ID);

    if (scrollContainer) {
      scrollContainer.scrollTo(0, 0);
    }
  }, []);

  return null;
};
