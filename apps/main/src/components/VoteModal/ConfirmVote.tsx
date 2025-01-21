import { useTranslation } from "@arc/i18n";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

export const ConfirmVote = ({
  amount,
  tokenAmount,
  appTitle,
}: {
  amount: string;
  tokenAmount: string;
  appTitle: string;
}) => {
  const { t } = useTranslation("catalog");

  return (
    <>
      <h1 className="text-title-1 text-text mb-6 font-medium">{t("VOTE.VOTES_AMOUNT", { votes: amount })}</h1>

      <List className="w-full">
        <ListItem
          leftTopText={<p className="text-base">{t("VOTE.PROJECT")}</p>}
          rightTopText={<p className="text-accent text-base">{appTitle}</p>}
          withSeparator
        />
        <ListItem
          leftTopText={<p className="text-base">{t("VOTE.CATEGORY")}</p>}
          rightTopText={<p className="text-base">Overall</p>}
          withSeparator
        />
        <ListItem
          leftTopText={<p className="text-base">{t("VOTE.NUMBER_OF_VOTES")}</p>}
          rightTopText={<p className="text-base">{amount}</p>}
          withSeparator
        />
        <ListItem
          leftTopText={<p className="text-base">{t("VOTE.AMOUNT")}</p>}
          rightTopText={<p className="text-base">{tokenAmount}</p>}
          withSeparator
        />
        <ListItem
          leftTopText={<p className="text-base">{t("VOTE.GAS")}</p>}
          rightTopText={<p className="text-base">~ 0,13 TON</p>}
          withSeparator
        />
      </List>
    </>
  );
};
