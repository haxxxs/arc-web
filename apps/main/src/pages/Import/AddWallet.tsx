import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { ArrowRightIcon } from "@arc/ui/icons/arrow-right";
import { KeySquareIcon } from "@arc/ui/icons/key-square";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";
import { AddSquareIcon } from "@arc/ui/assets/icons/add-square";

export const AddWallet = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  return (
    <>
      <h1 className="text-title-1 text-text mb-5 mt-4 font-medium">{t("IMPORT.ADD_WALLET")}</h1>

      <List withGap>
        <ListItem
          className="px-5 py-4"
          leftBottomText={
            <div className="text-caption-1 text-text-secondary text-left">{t("IMPORT.CREATE_DESCRIPTION")}</div>
          }
          leftIcon={<AddSquareIcon className="stroke-accent fill-none" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5 text-base">{t("IMPORT.CREATE_TITLE")}</div>}
          rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
          onClick={() => navigate(`${AppRoute.import}?mode=secret-key`)}
        />
        <ListItem
          className="px-5 py-4"
          leftBottomText={
            <div className="text-caption-1 text-text-secondary text-left">{t("IMPORT.EXISTING_DESCRIPTION")}</div>
          }
          leftIcon={<KeySquareIcon className="stroke-accent fill-none" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5 text-base">{t("IMPORT.EXISTING_TITLE")}</div>}
          rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
          onClick={() => navigate(`${AppRoute.import}?mode=existing`)}
        />
      </List>
    </>
  );
};
