import { memo } from "react";
import toast from "react-hot-toast";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { SCROLL_CONTAINER_ID } from "@arc/shared/constants/ui";
import { cn } from "@arc/ui/cn";
import { BankIcon } from "@arc/ui/icons/bank";
import { BriefcaseIcon } from "@arc/ui/icons/briefcase";
import { Convert3DCubeIcon } from "@arc/ui/icons/convert-3d-cube";
import { KeySquareIcon } from "@arc/ui/icons/key-square";
import { UserIcon } from "@arc/ui/icons/user";
import { Wallet2Icon } from "@arc/ui/icons/wallet-2";
import { Menu } from "@arc/ui/menu";

import { showMenuAtom } from "@/atoms/ui";
import { AppRoute, BankRoute } from "@/constants/routes";
import { usePlatformFeature } from "@/hooks/platform";

import BackButton, { backButtonExclude } from "./BackButton";
import { MainButton } from "./MainButton";
import { StyledToaster } from "./Toaster";
import { NoWalletErrorToast } from "./Toasts/NoWalletErrorToast";

export const Layout: React.FC = memo(() => {
  const { i18n, t } = useTranslation("wallet");
  const navigate = useNavigate();
  const location = useLocation();
  const showMenu = useAtomValue(showMenuAtom);
  const activeWallet = useTonWallet();
  const { usePlatformData } = usePlatformFeature();
  const { platform, isMobileWeb } = usePlatformData();

  // TODO: Придумать куда это вынести
  const items = [
    {
      label: t("MENU.WALLET"),
      icon: <Wallet2Icon />,
      onClick: () => {
        hapticFeedback.impactOccurred("medium");
        navigate(AppRoute.wallet);
      },
      active:
        location.pathname.startsWith(AppRoute.wallet) ||
        location.pathname.startsWith(AppRoute.send) ||
        location.pathname.startsWith(AppRoute.deposit),
      disabled: location.pathname === AppRoute.wallet,
    },
    {
      label: t("MENU.APPS"),
      icon: <BriefcaseIcon />,
      onClick: () => {
        hapticFeedback.impactOccurred("medium");
        navigate(AppRoute.catalog);
      },
      active: location.pathname.startsWith(AppRoute.catalog),
      disabled: location.pathname === AppRoute.catalog,
    },
    {
      label: t("MENU.MARKET"),
      icon: <Convert3DCubeIcon />,
      onClick: () => {
        hapticFeedback.impactOccurred("medium");
        navigate(AppRoute.market);
      },
      active: location.pathname.startsWith(AppRoute.market),
      disabled: location.pathname === AppRoute.market,
    },
    {
      label: t("MENU.BUY"),
      icon: <BankIcon />,
      onClick: async () => {
        hapticFeedback.impactOccurred("medium");
        if (!activeWallet) {
          await i18n.loadNamespaces("bank");
          toast(<NoWalletErrorToast onClick={() => toast.dismiss("buy-bank")} />, {
            id: "buy-bank",
            duration: 10000,
            icon: <KeySquareIcon className="stroke-accent h-8 w-8 fill-none" />,
          });
        } else {
          navigate(BankRoute.buy);
        }
      },
      active: location.pathname.startsWith(AppRoute.bank),
      disabled: location.pathname === AppRoute.bank,
    },
    {
      label: t("MENU.ACCOUNT"),
      icon: <UserIcon />,
      onClick: () => {
        hapticFeedback.impactOccurred("medium");
        navigate(AppRoute.settings);
      },
      active: location.pathname.startsWith(AppRoute.settings),
      disabled: location.pathname === AppRoute.settings,
    },
  ];

  return (
    <div className="bg-background flex h-screen flex-col overflow-hidden">
      <StyledToaster />
      <div className={cn("flex-grow overflow-y-auto", {
        "mb-17": showMenu,
      })} id={SCROLL_CONTAINER_ID}>
        <div
          className={cn({
            "m-auto box-border flex h-full w-full flex-col p-4": true,
            "mt-8": (platform === "android" || platform === "ios") && !backButtonExclude.includes(location.pathname),
            "pt-8": platform === "android" || platform === "ios",
            "max-w-[480px] mx-auto bg-background": platform === "web",
          })}
        >
          <Outlet />
        </div>
      </div>

      {showMenu && (
        <div
          className={cn(
            "fixed bottom-0 left-0 right-0 z-50 border-t-2 border-separator bg-background",
            platform === "web" ? "mx-auto max-w-[480px]" : ""
          )}
        >
          <Menu
            items={items}
            standalone={platform === "ios"}
          />
        </div>
      )}

      <MainButton />
      <BackButton />
    </div>
  );
});

Layout.displayName = "Layout";
