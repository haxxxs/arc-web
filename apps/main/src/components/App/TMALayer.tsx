/* eslint-disable no-use-before-define */

import React, { useEffect } from "react";

import { useLaunchParams, useViewport } from "@telegram-apps/sdk-react";

import { PageLoader } from "../Loader";

export const TMALayer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lp = useLaunchParams();
  const viewport = useViewport();

  // NOTE: Enable debug mode to see all the methods sent and events received.
  useEffect(() => {
    if (lp.initData?.startParam === "debug") {
      import("eruda").then((lib) => lib.default.init());
    }
  }, [lp.initData?.startParam]);

  if (!viewport) return <PageLoader />;

  return children;
};
