import { useCallback, useRef, useState } from "react";

import { useTranslation } from "@arc/i18n";
import { CloseIcon } from "@arc/ui/icons/close";

interface RecipientInputProps {
  value: string;
  onChange: (value: string) => void;
  userPhotoUrl?: string;
  username?: string;
  onBuyForMyself: () => void;
}

export const RecipientInput = ({ value, onChange, userPhotoUrl, username, onBuyForMyself }: RecipientInputProps) => {
  const { t } = useTranslation("wallet");

  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isMyself, setIsMyself] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleResetRecipient = useCallback(() => {
    onChange("");
    setIsInputFocused(true);
    setIsMyself(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }, [onChange]);

  const handleBuyForMyself = useCallback(() => {
    setIsMyself(true);
    setIsInputFocused(false);
    onBuyForMyself();
  }, [onBuyForMyself]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsMyself(false);
      onChange(e.target.value);
    },
    [onChange],
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-headline font-medium">{t("STARS.CHOOSE_RECIPIENT")}</span>
        <button className="text-accent text-headline font-medium" type="button" onClick={handleBuyForMyself}>
          {t("STARS.BUY_FOR_MYSELF")}
        </button>
      </div>
      <div className="relative">
        {!value || isInputFocused ? (
          <input
            ref={inputRef}
            className="bg-background-secondary text-text placeholder:text-text-secondary focus:ring-accent w-full rounded-2xl p-4 focus:outline-none focus:ring-2"
            placeholder={t("STARS.ENTER_TG_USERNAME")}
            type="text"
            value={value}
            onBlur={() => setIsInputFocused(false)}
            onChange={handleInputChange}
            onFocus={() => setIsInputFocused(true)}
          />
        ) : (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <div
            className="bg-background-secondary text-text w-full cursor-pointer rounded-2xl px-4 py-3"
            role="button"
            tabIndex={0}
            onClick={() => {
              setIsInputFocused(true);
              setTimeout(() => {
                inputRef.current?.focus();
              }, 0);
            }}
          >
            <div className="relative flex flex-col gap-1">
              <div className="text-text-secondary text-caption-2">{t("STARS.TG_USERNAME")}</div>
              <div className="flex items-center gap-2">
                {(isMyself || !value) && userPhotoUrl && (
                  <img alt={username} className="h-5 w-5 rounded-full" src={userPhotoUrl} />
                )}
                <span>{value}</span>
              </div>
              <button
                className="text-text-secondary absolute right-0 top-1/2 -translate-y-1/2"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetRecipient();
                }}
              >
                <CloseIcon className="stroke-text-secondary stroke-1" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
