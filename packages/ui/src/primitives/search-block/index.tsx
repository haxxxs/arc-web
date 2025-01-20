import React, { useRef } from "react";

import { useTranslation } from "@arc/i18n";

import { SearchNormalIcon } from "@/assets/icons/search-normal";

export const SearchBlock: React.FC<{ value?: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const { t } = useTranslation();

  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearchFocus = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
      role="presentation"
      onClick={handleSearchFocus}
    >
      <SearchNormalIcon className="stroke-text-secondary h-6 w-6" />

      <input
        ref={inputRef}
        className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 outline-none"
        placeholder={t("UI.SEARCH")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};
