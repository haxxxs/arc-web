import React from "react";

import { useNetwork } from "@arc/sdk";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";
import { TabGroup } from "@arc/ui/tab-group";

const networks = ["mainnet", "testnet"] as const;

const networksMap = networks.map((network) => ({ label: network.toUpperCase(), value: network }));

export const Settings: React.FC = () => {
  const { network, switchNetwork } = useNetwork();

  return (
    <div>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">Settings</h1>

      <List withGap>
        <ListItem
          leftTopText="App Network"
          rightTopText={
            <div className="flex items-center gap-2">
              <TabGroup items={networksMap} value={network} onSelect={switchNetwork as (value: string) => void} />
            </div>
          }
        />
      </List>

      {network === "testnet" && (
        <div className="text-negative text-headline p-2">
          At this moment, assets and sending transactions are not available on testnet
        </div>
      )}
    </div>
  );
};
