import React, { useRef } from "react";

import { useTranslation } from "@arc/i18n";

import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { TabGroup } from "@/primitives/tab-group";

import { Categories } from "./components/categories";
import { Marketings } from "./components/marketings";
import { TopApps } from "./components/top-apps";

interface AppItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
}

interface MarketingItem {
  id: string;
  image: string;
  title: string;
  url: string;
}

interface CategoryItem {
  id: string;
  title: string;
  apps: AppItem[];
}

export interface MainPageProps {
  marketings: MarketingItem[];
  categories: CategoryItem[];
  topApps: AppItem[];

  isCategoriesLoading: boolean;
  isMarketingsLoading: boolean;
  isTopAppsLoading: boolean;

  displayCategoryLink: boolean;

  tabs: { label: string; value: string }[];
  activeTab: string;

  searchValue: string;
  onSearchChange: (value: string) => void;

  onSelectTab: (category: string) => void;
  onCategoryClick: (categoryId: string) => void;
  onAppClick: (gameId: string, slug?: string) => void;
  onAdClick: (url: string) => void;
}

export const MainPage: React.FC<MainPageProps> = ({
  marketings,
  categories,
  topApps,

  isCategoriesLoading,
  isMarketingsLoading,
  isTopAppsLoading,

  displayCategoryLink,

  tabs,
  activeTab,

  searchValue,
  onSearchChange,

  onSelectTab,
  onCategoryClick,
  onAppClick,
  onAdClick,
}) => {
  const { t } = useTranslation("catalog");

  const inputRef = useRef<HTMLInputElement>(null);
  const handleSearchChange = (value: string) => {
    onSearchChange(value);
  };

  const handleSearchFocus = () => {
    inputRef.current?.focus();
  };

  return (
    <section className="flex flex-col gap-3">
      <div
        className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
        role="presentation"
        onClick={handleSearchFocus}
      >
        <SearchNormalIcon className="stroke-text-secondary h-6 w-6 shrink-0" />

        <input
          ref={inputRef}
          className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 min-w-[2ch] grow outline-none"
          placeholder={t("UI.SEARCH")}
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      <TabGroup
        items={tabs.map((tab) => ({ label: t(tab.label), value: tab.value }))}
        size="md"
        value={activeTab}
        onSelect={onSelectTab}
      />

      <div className="-ml-4 mb-1 w-[calc(100%+2rem)]">
        <Marketings isLoading={isMarketingsLoading} marketings={marketings} onAdClick={onAdClick} />
      </div>

      {activeTab === "Categories" && categories && (
        <Categories
          categories={categories}
          isLoading={isCategoriesLoading}
          onAppClick={onAppClick}
          onSeeAllClick={displayCategoryLink ? onCategoryClick : undefined}
        />
      )}

      {activeTab === "Top" && <TopApps isLoading={isTopAppsLoading} items={topApps} onAppClick={onAppClick} />}
    </section>
  );
};
