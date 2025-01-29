import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { Image } from "@arc/ui/image";

import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";

export const Congratulations = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  const onSupportLinkClick = useCallback(() => {
    if (isTma) {
      openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma]);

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
        title: t("STARS.CONTACT_SUPPORT"),
        onClick: () => {
          onSupportLinkClick();
        },
      }}
      title={t("STARS.BACK_TO_THE_WALLET")}
      onClick={() => {
        navigate(AppRoute.wallet, { replace: true });
      }}
    >
      <div className="flex h-full w-full justify-center">
        <div className="flex w-3/4 flex-col items-center justify-center gap-2">
          <div className="bg-background-secondary mb-2 flex items-center justify-center rounded-full p-6">
            <Image alt="popper" className="z-10 h-24 w-24" src="public/images/party-popper.svg" />
          </div>
          <div className="text-title-1 font-medium">{t("STARS.CONGRATULATIONS")}!</div>
          <div className="flex flex-col gap-6">
            <p className="text-text text-center">
              {t("STARS.THANKS_FOR_PURCHASE")}{" "}
              <Image alt="star" className="inline-flex h-6 w-6" src="public/images/star.svg" />
            </p>
            <p className="text-text text-center">{t("STARS.QUESTIONS")}</p>
          </div>
        </div>
      </div>
    </ShowMainButton>
  );
};
