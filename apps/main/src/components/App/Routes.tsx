/* eslint-disable no-use-before-define */

import React, { Suspense, useEffect, useMemo } from "react";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import { useLaunchParams } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai/react";
import { NuqsAdapter } from "nuqs/adapters/react-router";

import { useTonWallet } from "@arc/sdk";

import { showMenuAtom } from "@/atoms/ui";
import { onboardingCompletedAtom } from "@/atoms/user";
import { AppRoute, BankRoute, CatalogRoute, DepositRoute, MarketRoute, SettingsRoute } from "@/constants/routes";

import { Layout } from "../Layout";
import { PageLoader } from "../Loader";

// prettier-ignore
const appRoutes = {
  [AppRoute.welcome]: React.lazy(() => import("@/pages/Welcome").then((module) => ({ default: module.Welcome }))),
  [AppRoute.import]: React.lazy(() => import("@/pages/Import").then((module) => ({ default: module.ImportRoutes }))),
  [AppRoute.wallet]: React.lazy(() => import("@/pages/Wallet").then((module) => ({ default: module.Wallet }))),
  [AppRoute.swap]: React.lazy(() => import("@/pages/Wallet").then((module) => ({ default: module.Swap }))),
  [AppRoute.send]: React.lazy(() => import("@/pages/Send").then((module) => ({ default: module.SendRoutes }))),
  [AppRoute.history]: React.lazy(() => import("@/pages/Wallet").then((module) => ({ default: module.History }))),

  [BankRoute.index]: React.lazy(() => import("@/pages/Bank").then((module) => ({ default: module.Bank }))),
  [BankRoute.tasks]: React.lazy(() => import("@/pages/Bank").then((module) => ({ default: module.BankTasks }))),
  [BankRoute.stake]: React.lazy(() => import("@/pages/Bank").then((module) => ({ default: module.BankStake }))),
  [BankRoute.buy]: React.lazy(() => import("@/pages/Bank").then((module) => ({ default: module.BankBuy }))),
  [BankRoute.history]: React.lazy(() => import("@/pages/Bank").then((module) => ({ default: module.BankHistory }))),

  [DepositRoute.index]: React.lazy(() => import("@/pages/Deposit").then((module) => ({ default: module.Deposit }))),
  [DepositRoute.external]: React.lazy(() => import("@/pages/Deposit").then((module) => ({ default: module.DepositExternal })),),

  [CatalogRoute.index]: React.lazy(() => import("@/pages/Catalog").then((module) => ({ default: module.Catalog }))),
  [CatalogRoute.game]: React.lazy(() => import("@/pages/Catalog").then((module) => ({ default: module.CatalogGame }))),
  [CatalogRoute.leaders]: React.lazy(() => import("@/pages/Catalog").then((module) => ({ default: module.CatalogLeaders })),),
  [CatalogRoute.category]: React.lazy(() => import("@/pages/Catalog").then((module) => ({ default: module.CatalogCategory })),),

  [MarketRoute.index]: React.lazy(() => import("@/pages/Market").then((module) => ({ default: module.Market }))),
  [MarketRoute.list]: React.lazy(() => import("@/pages/Market").then((module) => ({ default: module.OrdersList }))),
  [MarketRoute.order]: React.lazy(() => import("@/pages/Market").then((module) => ({ default: module.Order }))),
  [MarketRoute.create]: React.lazy(() => import("@/pages/Market").then((module) => ({ default: module.CreateOrder }))),
  [MarketRoute.confirm]: React.lazy(() =>import("@/pages/Market").then((module) => ({ default: module.ConfirmCreateOrder }))),

  [AppRoute.news]: React.lazy(() => import("@/pages/News").then((module) => ({ default: module.News }))),

  [SettingsRoute.index]: React.lazy(() => import("@/pages/Settings").then((module) => ({ default: module.Settings }))),
  [SettingsRoute.walletSafety]: React.lazy(() => import("@/pages/Settings").then((module) => ({ default: module.WalletSafety }))),
};
// prettier-ignore-end

export const MainRoutes = () => {
  const lp = useLaunchParams();
  const showMenu = useSetAtom(showMenuAtom);

  const onboardingCompleted = useAtomValue(onboardingCompletedAtom);
  const activeWallet = useTonWallet();

  const startPath = useMemo(() => {
    if (!onboardingCompleted) return AppRoute.welcome;
    if (!activeWallet) return AppRoute.catalog;

    return AppRoute.wallet;
  }, [onboardingCompleted, activeWallet]);

  useEffect(() => {
    showMenu(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <NuqsAdapter>
      <Router>
        <Routes>
          <Route element={<Layout platform={lp.platform} />}>
            {Object.entries(appRoutes).map(([path, Component]) => (
              <Route
                key={path}
                path={path}
                element={
                  <Suspense fallback={<PageLoader />}>
                    <Component />
                  </Suspense>
                }
              />
            ))}

            <Route path="*" element={<Navigate to={startPath} />} />
          </Route>
        </Routes>
      </Router>
    </NuqsAdapter>
  );
};
