import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { ArrowRightIcon } from "@arc/ui/icons/arrow-right";
import { CardIcon } from "@arc/ui/icons/card";
import { EmptyWalletAddIcon } from "@arc/ui/icons/empty-wallet-add";
import { ScanBarcodeIcon } from "@arc/ui/icons/scan-barcode";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { DepositRoute } from "@/constants/routes";

export const Deposit = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  return (
    <div className="min-h-full">
      <h1 className="text-title-1 text-text my-4 font-medium">{t("DEPOSIT.TITLE")}</h1>
      <div className="space-y-3">
        <List withGap>
          <ListItem
            className="px-5 py-4"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">{t("DEPOSIT.EXTERNAL_DESCRIPTION")}</div>
            }
            leftIcon={<ScanBarcodeIcon className="stroke-accent fill-none" />}
            leftIconClassName="self-start"
            leftTopText={<div className="mt-0.5 text-base">{t("DEPOSIT.EXTERNAL_TITLE")}</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => navigate(DepositRoute.external)}
          />
          <ListItem
            className="px-5 py-4 opacity-50"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">{t("DEPOSIT.BANK_CARD_DESCRIPTION")}</div>
            }
            leftIcon={<CardIcon className="stroke-accent fill-none" />}
            leftIconClassName="self-start"
            leftTopText={<div className="mt-0.5 text-base">{t("DEPOSIT.BANK_CARD_TITLE")}</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => toast.error(t("ERRORS.COMING_SOON"))}
          />
          <ListItem
            className="px-5 py-4 opacity-50"
            leftBottomText={
              <div className="text-caption-1 text-text-secondary text-left">
                {t("DEPOSIT.NO_INTERMEDIARIES_DESCRIPTION")}
              </div>
            }
            leftIcon={<EmptyWalletAddIcon className="stroke-accent fill-none" />}
            leftIconClassName="self-start"
            leftTopText={<div className="mt-0.5 text-base">{t("DEPOSIT.NO_INTERMEDIARIES_TITLE")}</div>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            onClick={() => toast.error(t("ERRORS.COMING_SOON"))}
          />
        </List>
      </div>
    </div>
  );
};
