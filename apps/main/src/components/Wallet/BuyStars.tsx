import { memo } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { StarsIcon } from "@arc/ui/icons/telegram-stars";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";

export const BuyStars = memo(() => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  return (
    <ListItem
      className="mb-8 mt-4"
      leftBottomText={t("STARS.DESCRIPTION")}
      leftIcon={
        <div className="rounded-full p-2 bg-accent">
          <StarsIcon className="h-7 w-7 fill-white" />
        </div>
      }
      leftTopText={<h1 className="text-accent font-medium">{t("STARS.TITLE")}</h1>}
      rightIcon={
        <button
          className="text-headline bg-accent rounded-[10px] px-4 py-1 font-medium text-white"
          type="button"
        >
          {t("STARS.BUY")}
        </button>
      }
      onClick={() => {
        navigate(AppRoute.buyStars);
      }}
    />
  );
});

BuyStars.displayName = "BuyStars";
