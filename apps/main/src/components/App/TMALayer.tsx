import React from "react";

import { useViewport } from "@telegram-apps/sdk-react";

import { PageLoader } from "../Loader";

export const TMALayer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const viewport = useViewport();

  if (!viewport) return <PageLoader />;

  return children;
};
