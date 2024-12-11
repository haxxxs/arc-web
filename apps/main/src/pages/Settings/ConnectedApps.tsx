import React from "react";

import { usePopup } from "@telegram-apps/sdk-react";
import { useAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { LogoutIcon } from "@arc/ui/assets/icons/logout";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { connectionsAtom } from "@/atoms/tonConnect";

export const ConnectedApps: React.FC = () => {
  const [connectedApps, setConnectedApps] = useAtom(connectionsAtom);
  const activeWallet = useTonWallet();
  const popup = usePopup();

  const handleDisconnectApp = (clientSessionId: string) => {
    popup
      .open({
        title: "Delete connection?",
        message: "Are you sure?",
        buttons: [
          { id: "disconnect", type: "destructive", text: "Disconnect" },
          { id: "cancel", type: "default", text: "Cancel" },
        ],
      })
      .then((buttonId) => {
        if (buttonId === "disconnect") {
          if (!activeWallet) throw new Error("No active wallet");
          setConnectedApps((prevConnections) => ({
            ...prevConnections,
            [activeWallet.address]:
              prevConnections?.[activeWallet.address]?.filter((item) => item.clientSessionId !== clientSessionId) ?? [],
          }));
        }
      });
  };

  if (!activeWallet) throw new Error("No active wallet");

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">Connected Apps</h1>

      <List withGap>
        {connectedApps[activeWallet.address]?.map((app) => (
          <ListItem
            key={app.clientSessionId}
            leftBottomText={<div className="text-caption-2 text-text-secondary">{app.manifest.url}</div>}
            leftIcon={<img alt={app.manifest.name} className="h-12 w-12 rounded-xl" src={app.manifest.iconUrl} />}
            leftTopText={<div className="text-headline">{app.manifest.name}</div>}
            rightIcon={
              <LogoutIcon
                className="stroke-negative fill-none"
                onClick={() => handleDisconnectApp(app.clientSessionId)}
              />
            }
          />
        ))}
      </List>
    </>
  );
};
