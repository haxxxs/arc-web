import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { useBackButton, useLaunchParams, useMainButton } from "@telegram-apps/sdk-react";

export const InitTelegramDataListener = () => {
  const { t: _t, i18n } = useTranslation();
  const lp = useLaunchParams();

  const mb = useMainButton();
  const backButton = useBackButton();

  useEffect(() => {
    mb.hide();
    backButton.hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mb.setBgColor("#07ACFF");
    mb.setTextColor("#FFFFFF");
  }, [mb]);

  useEffect(() => {
    if (lp.initData?.user?.languageCode) {
      i18n.languages.forEach((lang) => {
        if (lp.initData?.user?.languageCode === lang) {
          i18n.reloadResources([lang]).then(() => i18n.changeLanguage(lang));
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lp.initData?.user?.languageCode]);

  return null;
};
