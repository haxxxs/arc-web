import React, { useCallback } from "react";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { MainPage } from "@arc/ui/features/market/main-page";

import { isTmaEnvironmentAtom } from "@/atoms/ui";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();

  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma, utils]);

  return (
    <MainPage onBuyClick={() => {}} onOrderCreate={() => {}} onSellClick={() => {}} onSupportClick={supportHandler} />
  );
};
