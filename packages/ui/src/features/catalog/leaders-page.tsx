import { useTranslation } from "@arc/i18n";

export const LeadersPage = () => {
  const { t } = useTranslation();

  return <div>{t("CATALOG.LEADERS_PAGE")}</div>;
};
