import { useEffect } from "react";

import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { showMenuAtom } from "@/atoms/ui";

import { AddWallet } from "./AddWallet";
import { Existing } from "./Existing";
import { SecretKey } from "./SecretKey";

export const ImportRoutes = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const [mode] = useQueryState<"add-wallet" | "secret-key" | "existing" | undefined>("mode", {
    defaultValue: undefined,
    parse: (value) => value as "add-wallet" | "secret-key" | "existing",
  });

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (mode === "add-wallet") {
    return <AddWallet />;
  }

  if (mode === "secret-key") {
    return <SecretKey />;
  }

  if (mode === "existing") {
    return <Existing />;
  }

  return <AddWallet />;
};
