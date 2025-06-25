import { useCallback, useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";

import { useTranslation } from "@arc/i18n";
import { CloseIcon } from "@arc/ui/icons/close";
import { cn } from "@arc/ui/cn";

interface RecipientInputProps {
  value: string;
  onChange: (value: string) => void;
  userPhotoUrl?: string;
  username?: string;
  onBuyForMyself: () => void;
  hasError?: boolean;
}

export interface RecipientInputRef {
  focus: () => void;
}

export const RecipientInput = forwardRef<RecipientInputRef, RecipientInputProps>(
  ({ value, onChange, userPhotoUrl, username, onBuyForMyself, hasError }, ref) => {
    const { t } = useTranslation("wallet");

    const [isInputFocused, setIsInputFocused] = useState(false);
    const [isMyself, setIsMyself] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
      focus: () => {
        setIsInputFocused(true);
        if (inputRef.current) {
          inputRef.current.focus();
        }
      },
    }));

    const handleResetRecipient = useCallback(() => {
      onChange("");
      setIsInputFocused(true);
      setIsMyself(false);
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

    useEffect(() => {
      if (isInputFocused && inputRef.current) {
        inputRef.current.focus();
      }
    }, [isInputFocused]);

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
              className={cn(
                "w-full rounded-2xl p-4 focus:outline-none focus:ring-2",
                "bg-background-secondary text-text placeholder:text-text-secondary",
                hasError
                  ? "ring-2 ring-red-500 focus:ring-red-500"
                  : "focus:ring-accent"
              )}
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
              className={cn(
                "w-full cursor-pointer rounded-2xl px-4 py-3",
                "bg-background-secondary text-text",
                hasError && "ring-2 ring-red-500"
              )}
              role="button"
              tabIndex={0}
              onClick={() => {
                setIsInputFocused(true);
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
        {hasError && (
          <p className="text-red-500 text-caption-2 mt-2">{t("STARS.RECIPIENT_REQUIRED")}</p>
        )}
      </div>
    );
  }
);

RecipientInput.displayName = "RecipientInput";
