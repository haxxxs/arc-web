import { memo } from "react";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { FewStarsIcon } from "@arc/ui/icons/telegram-stars-2";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";

export const BuyStars = memo(() => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const activeWallet = useTonWallet();

  return (
    <ListItem
      className="mb-8 mt-4"
      leftBottomText={t("STARS.DESCRIPTION")}
      leftIcon={
        <div
          className="rounded-full p-2"
          style={{
            background: "linear-gradient(220deg, #D954AD 0%, #9873FE 50%, #57D1FA 100%)",
          }}
        >
          <FewStarsIcon className="h-8 w-8 fill-white" />
        </div>
      }
      leftTopText={
        <h1
          className="font-medium"
          style={{
            background: "linear-gradient(200deg, #57D1FA 0%, #9873FE 52%, #D954AD 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          {t("STARS.TITLE")}
        </h1>
      }
      rightIcon={
        <button
          className={`text-headline rounded-xl px-6 py-2 font-medium ${
            activeWallet ? "bg-accent text-white" : "bg-accent-2 text-white"
          } transition-colors`}
          disabled={!activeWallet}
          type="button"
        >
          {t("STARS.BUY")}
        </button>
      }
      onClick={() => {
        if (activeWallet) {
          navigate(AppRoute.buyStars);
        }
      }}
    />
  );
});

BuyStars.displayName = "BuyStars";
