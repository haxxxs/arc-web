import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { InlineStarIcon } from "@arc/ui/icons/inline-star";
import { PartyPopperIcon } from "@arc/ui/icons/party-popper";

import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";

export const Congratulations = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  const onSupportLinkClick = useCallback(() => {
    if (isTma) {
      openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      secondary={{
        title: "Contact Support",
        onClick: () => {
          onSupportLinkClick();
        },
      }}
      title="Back to the Wallet"
      onClick={() => {
        navigate("/");
      }}
    >
      <div className="flex h-full w-full justify-center">
        <div className="flex w-3/4 flex-col items-center justify-center gap-2">
          <div className="bg-background-secondary absolute mb-60 flex h-32 w-32 items-center justify-center rounded-full">
            <PartyPopperIcon className="z-10 h-24 w-24" />
          </div>
          <div className="text-title-1 mt-20 font-medium">Congratulations!</div>
          <div className="flex flex-col gap-6">
            <p className="text-text text-center">
              Thank you for your purchase! Your stars are on their way{" "}
              <InlineStarIcon className="inline-flex h-6 w-6" />{" "}
            </p>
            <p className="text-text text-center">
              If you have any questions, please feel free to contact our support team
            </p>
          </div>
        </div>
      </div>
    </ShowMainButton>
  );
};
