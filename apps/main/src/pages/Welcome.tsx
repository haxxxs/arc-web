import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai/react";
import { useTranslation } from "node_modules/@arc/i18n/src";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { WalletNewIcon } from "@arc/ui/icons/wallet-new";

import { showMenuAtom } from "@/atoms/ui";
import { onboardingCompletedAtom } from "@/atoms/user";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";

export const Welcome = () => {
  const { t } = useTranslation("wallet");
  const showMenu = useSetAtom(showMenuAtom);

  const navigate = useNavigate();
  const setOnboardingCompleted = useSetAtom(onboardingCompletedAtom);
  useApps();

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      secondary={{
        title: t("IMPORT.CONNECT_WALLET"),
        onClick: () => {
          setOnboardingCompleted(true);
          navigate(`${AppRoute.import}?mode=existing`);
        },
      }}
      title={t("IMPORT.CREATE_TITLE")}
      onClick={() => {
        setOnboardingCompleted(true);
        navigate(`${AppRoute.import}?mode=secret-key`);
      }}
    >
      <div className="h-full w-full flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-6 justify-center">
          <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-background-secondary">
            <WalletNewIcon />
          </div>
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-title-1 text-text font-medium">
              ArcWallet
            </h1>
            <p className="text-text-secondary w-2/3 text-center text-body-2">
              {t("IMPORT.CREATE_DESCRIPTION")}
            </p>
          </div>
        </div>
      </div>

    </ShowMainButton>
  );
};
