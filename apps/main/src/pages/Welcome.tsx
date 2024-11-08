import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai/react";

import { CoinIcon } from "@arc/ui/icons/coin";
import { GameboyIcon } from "@arc/ui/icons/gameboy";
import { ShieldTickIcon } from "@arc/ui/icons/shield-tick";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { useApps } from "@/api/architecton/useApps";
import { showMenuAtom } from "@/atoms/ui";
import { onboardingCompletedAtom } from "@/atoms/user";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";

export const Welcome = () => {
  const showMenu = useSetAtom(showMenuAtom);

  const navigate = useNavigate();
  const setOnboardingCompleted = useSetAtom(onboardingCompletedAtom);
  useApps(); // prefetch for best new users experience

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      title="Next"
      onClick={() => {
        setOnboardingCompleted(true);
        navigate(AppRoute.catalog);
      }}
    >
      <h1 className="text-title-1 mb-5 mt-4 font-medium">
        Welcome to <span className="text-accent">Architec.TON</span>
      </h1>

      <List withGap>
        <ListItem
          className="px-5 py-4"
          leftBottomText="Our wallet has some of the lowest transaction levels on the TON blockchain network in the world. We are working to make sure that you pay even less."
          leftIcon={<CoinIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">Low transaction fees</div>}
        />

        <ListItem
          className="px-5 py-4"
          leftBottomText="Massive support for tokens of a large number of game projects created on the basis of the TON blockchain. Tokenization of everyday products."
          leftIcon={<GameboyIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">Combining game projects</div>}
        />

        <ListItem
          className="px-5 py-4"
          leftBottomText="High level of personal data security. Full responsibility for the decentralization of all information."
          leftIcon={<ShieldTickIcon className="stroke-accent h-6 w-6" />}
          leftIconClassName="self-start"
          leftTopText={<div className="mt-0.5">Data security level</div>}
        />
      </List>
    </ShowMainButton>
  );
};
