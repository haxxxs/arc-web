import { useLayoutEffect } from "react";

export const ScrollToTopOnMount = () => {
  useLayoutEffect(() => {
    const scrollContainer = document.getElementById("scroll-container");

    if (scrollContainer) {
      scrollContainer.scrollTo(0, 0);
    }
  }, []);

  return null;
};
