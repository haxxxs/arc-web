import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { useWalletsInfo } from "@arc/shared/api/architecton/useWalletsInfo";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { cn } from "@arc/ui/cn";
import { ArrowCircleDown2Icon } from "@arc/ui/icons/arrow-circle-down-2";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";

import { SkeletonListItem } from "../Skeleton/ListItem";

export const WalletHistory = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const { formatDate, formatTokenValue } = useFormatter();

  const { data, isLoading } = useWalletsInfo();

  if (isLoading)
    return (
      <>
        <h3 className="text-title-1 text-text mb-2 font-medium">{t("HISTORY.TITLE")}</h3>
        <List>
          <SkeletonListItem />
          <SkeletonListItem />
          <SkeletonListItem />
        </List>
      </>
    );

  if (!data || !data.wallets[0]?.history) return null;

  const { history } = data.wallets[0];

  return (
    <>
      <h3 className="text-title-1 text-text mb-2 font-medium">{t("HISTORY.TITLE")}</h3>

      {history.length === 0 && <div className="text-text-secondary">{t("HISTORY.EMPTY")}</div>}

      <List
        className={history.length <= 1 ? "p-0" : "pt-1"}
        expandText={t("HISTORY.SEE_ALL")}
        onExpand={history.length > 0 ? () => navigate(AppRoute.history) : undefined}
      >
        {history.slice(0, 4).map((tx) => (
          <ListItem
            key={tx.utime + tx.type}
            leftBottomText={trimAddress(tx.type === "in" ? tx.addressFrom : tx.addressTo)}
            leftIcon={
              tx.type === "in" ? (
                <ArrowCircleDown2Icon className="bg-accent flex h-11 w-11 items-center justify-center rounded-full stroke-white p-2" />
              ) : (
                <ArrowCircleUp2Icon className="bg-accent flex h-11 w-11 items-center justify-center rounded-full stroke-white p-2" />
              )
            }
            leftTopText={<p className="font-normal">{tx.type === "in" ? t("HISTORY.RECEIVED") : t("HISTORY.SENT")}</p>}
            rightBottomText={formatDate(new Date(tx.utime * 1000))}
            rightTopText={
              <p
                className={cn("font-medium", tx.type === "in" && "text-positive")}
              >{`${tx.type === "in" ? "+" : "-"}${formatTokenValue(tx.value)} ${tx.symbol}`}</p>
            }
            withSeparator
            onClick={() => {
              navigate(AppRoute.history);
            }}
          />
        ))}
      </List>
    </>
  );
};
