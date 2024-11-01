import React, { useCallback } from "react";

import { MainPage } from "@arc/ui/features/market/main-page";
import { useAtomValue } from "jotai";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { useUtils } from "@telegram-apps/sdk-react";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils()

  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma])

  return (
    <MainPage
      buyActionHandler={()=> {}}
      sellActionHandler={() => {}}
      supportHandler={supportHandler}
    />
  )
}
