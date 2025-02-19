import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai/react";
import { Trans, useTranslation } from "node_modules/@arc/i18n/src";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { CoinIcon } from "@arc/ui/icons/coin";
import { GameboyIcon } from "@arc/ui/icons/gameboy";
import { ShieldTickIcon } from "@arc/ui/icons/shield-tick";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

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
      title={t("UI.NEXT")}
      onClick={() => {
        setOnboardingCompleted(true);
        navigate(AppRoute.catalog);
      }}
    >
      <h1 className="text-title-1 text-text mb-5 mt-4 font-medium">
        <Trans components={[<span key="0" className="text-accent" />]} i18nKey="WELCOME.TITLE" ns="wallet" />
      </h1>

      <List withGap>
        <ListItem
          className="px-5 py-4"
          leftBottomText={t("WELCOME.FEES_DESCRIPTION")}
          leftIcon={<CoinIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">{t("WELCOME.FEES_TITLE")}</div>}
        />

        <ListItem
          className="px-5 py-4"
          leftBottomText={t("WELCOME.GAMES_DESCRIPTION")}
          leftIcon={<GameboyIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">{t("WELCOME.GAMES_TITLE")}</div>}
        />

        <ListItem
          className="px-5 py-4"
          leftBottomText={t("WELCOME.SECURITY_DESCRIPTION")}
          leftIcon={<ShieldTickIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">{t("WELCOME.SECURITY_TITLE")}</div>}
        />
      </List>
    </ShowMainButton>
  );
};
