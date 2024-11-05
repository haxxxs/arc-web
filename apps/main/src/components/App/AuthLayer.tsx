/* eslint-disable no-use-before-define */

import type React from "react";

import { useEffect, useMemo } from "react";

import { useLaunchParams } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";

import { useNetwork, useTonWallet } from "@arc/sdk";

import { useAuth } from "@/api/architecton/useAuth";

export const AuthLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const activeWallet = useTonWallet();
  const { network } = useNetwork();
  const { initDataRaw } = useLaunchParams();

  const authMutation = useAuth();

  const initTon = useMemo(() => {
    if (!activeWallet) return undefined;

    return {
      network,
      address: Address.parse(activeWallet.address).toString({ bounceable: false }),
      publicKey: activeWallet.publicKey,
    };
  }, [network, activeWallet]);

  useEffect(() => {
    authMutation.mutate({
      authType: "telegram",
      initDataRaw: import.meta.env.PROD ? initDataRaw : undefined,
      initTon,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initTon]);

  return children;
};
