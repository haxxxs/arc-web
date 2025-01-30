import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { LANGUAGES_LIST, useTranslation } from "@arc/i18n";
import { TickCircleIcon } from "@arc/ui/icons/tick-circle";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { showMenuAtom } from "@/atoms/ui";
import { SettingsRoute } from "@/constants/routes";

export const WalletLanguage: React.FC = () => {
  const { i18n, t } = useTranslation("wallet");
  const navigate = useNavigate();

  const setShowMenu = useSetAtom(showMenuAtom);

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    navigate(SettingsRoute.index, { replace: true });
  };

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("SETTINGS.WALLET_LANGUAGE")}</h1>
      <List className="mb-4">
        {LANGUAGES_LIST.map((lang) => (
          <ListItem
            key={lang.lang}
            leftBottomText={lang.example}
            leftTopText={lang.name}
            rightIcon={
              i18n.language === lang.lang ? <TickCircleIcon className="stroke-accent h-5 w-5 fill-none" /> : undefined
            }
            withSeparator
            onClick={() => selectLanguage(lang.lang)}
          />
        ))}
      </List>
    </>
  );
};
