import { useRef } from "react";

import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

interface App {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
}

interface CategoryPageProps {
  title: string;
  apps: App[];

  searchValue: string;
  onSearchChange: (value: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({ title, apps, searchValue, onSearchChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleSearchChange = (value: string) => {
    onSearchChange(value);
  };

  const handleSearchFocus = () => {
    inputRef.current?.focus();
  };

  return (
    <div>
      <div
        role="presentation"
        className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
        onClick={handleSearchFocus}
      >
        <SearchNormalIcon className="stroke-text-secondary h-6 w-6" />
        <input
          ref={inputRef}
          placeholder="Search"
          className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 outline-none"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      <div className="mt-6 flex items-end justify-between">
        <h1 className="text-title-1">{title}</h1>
      </div>

      <List className="my-4">
        {apps.map((app, idx) => (
          <ListItem
            key={app.id}
            leftIcon={
              <div className="text-text-secondary flex items-center gap-3">
                <div
                  className={cn("text-headline text-center", {
                    "w-[24px]": apps.length >= 10,
                    "w-[30px]": apps.length >= 100,
                  })}
                >
                  {idx + 1}.
                </div>
                <img className="h-14 w-14 rounded-xl" src={getImageUrl(app.icon)} alt="" />
              </div>
            }
            leftTopText={<p className="overflow-hidden text-ellipsis">{app.title}</p>}
            leftBottomText={<p className="line-clamp-2">{app.subtitle}</p>}
            rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
            withSeparator
            fullWidth
          />
        ))}
      </List>
    </div>
  );
};
