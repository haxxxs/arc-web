import React, { useEffect } from "react";

import { swipeBehavior, viewport } from "@telegram-apps/sdk-react";

import { PageLoader } from "../Loader";

export const TMALayer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    swipeBehavior.mount();
    if (swipeBehavior.isVerticalEnabled()) {
      swipeBehavior.disableVertical();
    }
  }, []);

  useEffect(() => {
    if (!viewport) return;

    viewport.expand();
  }, []);

  if (!viewport) return <PageLoader />;

  return children;
};
