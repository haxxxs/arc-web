import React, { useEffect } from "react";

import { useSwipeBehavior, useViewport } from "@telegram-apps/sdk-react";

import { PageLoader } from "../Loader";

export const TMALayer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const viewport = useViewport();
  const swipeBehavior = useSwipeBehavior();

  useEffect(() => {
    if (swipeBehavior.isVerticalSwipeEnabled) {
      swipeBehavior.disableVerticalSwipe();
    }
  }, [swipeBehavior]);

  useEffect(() => {
    if (!viewport) return;

    viewport.expand();
  }, [viewport]);

  if (!viewport) return <PageLoader />;

  return children;
};
