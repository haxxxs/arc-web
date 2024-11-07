import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { MainPage } from "@arc/ui/features/market/main-page";

import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { MarketRoute } from "@/constants/routes";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const navigate = useNavigate();

  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma, utils]);

  return (
    <MainPage
      onBuyClick={() => {}}
      onSellClick={() => {}}
      onSupportClick={supportHandler}
      onOrderCreate={() => navigate(MarketRoute.create)}
    />
  );
};
