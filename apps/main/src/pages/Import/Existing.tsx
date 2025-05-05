import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@arc/i18n";
import { useTonWallets } from "@arc/sdk";
import { TabGroup } from "@arc/ui/tab-group";

import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { AppRoute } from "@/constants/routes";

// TODO: move to SDK
const WALLET_VERSIONS = ["V5R1", "V4"] as const;
const WALLET_VERSIONS_MAP = {
  V5R1: "V5",
  V4: "V4",
};

type WalletVersion = (typeof WALLET_VERSIONS)[number];

const SEED_PHRASE_LENGTHS = ["12", "24"] as const;
type SeedPhraseLength = (typeof SEED_PHRASE_LENGTHS)[number];

export const Existing = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const [seedPhraseLength, setSeedPhraseLength] = useState<SeedPhraseLength>("12");
  const [seedPhrase, setSeedPhrase] = useState<string[]>(Array(24).fill(""));
  const [hideButton, setHideButton] = useState(false);
  const [walletVersion, setWalletVersion] = useState<WalletVersion>("V5R1");
  const { addWallet, list } = useTonWallets();

  const handleSubmit = async () => {
    setHideButton(true);
    try {
      const pin = await promptPincode(list.length > 0 ? "get" : "set");

      if (!pin) {
        throw new Error(t("UI.CANCEL"));
      }

      const trimmedSeedPhrase = seedPhrase.map((word) => word.trim());

      addWallet(trimmedSeedPhrase, pin, walletVersion);

      navigate(AppRoute.wallet);
    } catch (err) {
      setHideButton(false);
      toast.error(err instanceof Error ? err.message : t("IMPORT.CANT_CREATE_WALLET"));
    }
  };

  const handlePaste = async (pastedText?: string) => {
    try {
      const text = pastedText || (await navigator.clipboard.readText());
      const words = text.trim().split(/\s+/);
      const expectedWordCount = parseInt(seedPhraseLength, 10);

      if (words.length === expectedWordCount) {
        setSeedPhrase(words.concat(Array(24 - words.length).fill("")));
      } else {
        throw new Error(t("IMPORT.NO_X_WORDS", { count: expectedWordCount }));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("IMPORT.NO_CLIPBOARD_ACCESS"));
    }
  };

  const handleInputChange = (index: number, value: string) => {
    const newSeedPhrase = [...seedPhrase];
    newSeedPhrase[index] = value;
    setSeedPhrase(newSeedPhrase);

    const expectedWordCount = parseInt(seedPhraseLength, 10);
    if (value.split(" ").length === expectedWordCount) {
      handlePaste(value);
    }
  };

  const handleSeedPhraseLengthChange = (length: string) => {
    setSeedPhraseLength(length as SeedPhraseLength);
    setSeedPhrase(Array(parseInt(length, 10)).fill("").concat(Array(24 - parseInt(length, 10)).fill("")));
  };

  const wordCount = parseInt(seedPhraseLength, 10);
  const isValid = seedPhrase.slice(0, wordCount).every(word => word.trim().length > 0);

  return (
    <ShowMainButton
      disabled={!isValid}
      hidden={hideButton}
      secondary={{
        title: t("IMPORT.PASTE_SECRET_KEY"),
        onClick: () => handlePaste(),
        hidden: hideButton,
      }}
      title={t("IMPORT.CONNECT")}
      onClick={handleSubmit}
    >
      <div className="flex flex-col gap-4 mb-5">
        <div className="flex justify-between gap-2">
          <h1 className="text-title-1 text-textfont-medium">{t("IMPORT.EXISTING")}</h1>
          <TabGroup
            items={WALLET_VERSIONS.map((version) => ({ label: WALLET_VERSIONS_MAP[version], value: version }))}
            value={walletVersion}
            onSelect={setWalletVersion as (value: string) => void}
          />
        </div>

        <div className="flex items-center justify-between font-medium gap-2">
          <TabGroup
            className="w-full"
            items={SEED_PHRASE_LENGTHS.map((length) => ({ label: `${length} ${t("IMPORT.WORDS")}`, value: length }))}
            value={seedPhraseLength}
            onSelect={handleSeedPhraseLengthChange}
          />
        </div>
      </div>
      <div className={`grid pb-20 grid-cols-2 gap-2 ${seedPhraseLength === "24" ? "grid-rows-12" : "grid-rows-6"}`}>
        {seedPhrase.slice(0, wordCount).map((word, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={index} className="bg-background-secondary flex items-center gap-2 rounded-2xl px-5 py-4">
            <div className="text-text-secondary">{index + 1}.</div>
            <input
              className="w-full bg-transparent focus:outline-none"
              type="text"
              value={word}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onPaste={(e) => {
                e.preventDefault();
                handlePaste(e.clipboardData.getData("text"));
              }}
            />
          </div>
        ))}
      </div>

      {PincodeModalComponent}
    </ShowMainButton>
  );
};
