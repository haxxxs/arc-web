import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { ShieldTickIcon } from "@arc/ui/icons/shield-tick";

import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";

export const Completed = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  return (
    <ShowMainButton title={t("REGISTER.LETSGO")} onClick={() => navigate(AppRoute.wallet)}>
      <h1 className="text-title-1 text-text mb-2 mt-4 font-medium">{t("REGISTER.COMPLETED")}</h1>

      <div className="text-text-secondary text-base">
        Congratulations, you have completed the wallet registration process.{" "}
        <span className="text-accent">Architec.TON</span> will do everything to make you feel comfortable!
      </div>

      <ShieldTickIcon className="stroke-accent mx-auto my-16 h-40 w-40 fill-none" />
    </ShowMainButton>
  );
};
