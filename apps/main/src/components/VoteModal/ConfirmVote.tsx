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
}) => (
  <>
    <h1 className="text-title-1 text-text mb-6 font-medium">{amount} Votes for Project</h1>

    <List className="w-full">
      <ListItem
        leftTopText={<p className="text-base">Project</p>}
        rightTopText={<p className="text-accent text-base">{appTitle}</p>}
        withSeparator
      />
      <ListItem
        leftTopText={<p className="text-base">Category</p>}
        rightTopText={<p className="text-base">Overall</p>}
        withSeparator
      />
      <ListItem
        leftTopText={<p className="text-base">Number of Votes</p>}
        rightTopText={<p className="text-base">{amount}</p>}
        withSeparator
      />
      <ListItem
        leftTopText={<p className="text-base">Amount</p>}
        rightTopText={<p className="text-base">{tokenAmount}</p>}
        withSeparator
      />
      <ListItem
        leftTopText={<p className="text-base">Gas</p>}
        rightTopText={<p className="text-base">~ 0,13 TON</p>}
        withSeparator
      />
    </List>
  </>
);
