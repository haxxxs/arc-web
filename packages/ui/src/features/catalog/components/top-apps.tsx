import { useTranslation } from "@arc/i18n";

import { List } from "@/primitives/list";
import { getImageUrl } from "@/utils/get-image-url";
import { getIndent } from "@/utils/get-intend";

import { AppItem } from "./app-item";
import { AppsListSkeleton } from "./apps-list-skeleton";

interface App {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
  slug: string;
}

interface TopAppsProps {
  isLoading: boolean;
  items: App[];
  onAppClick: (appId: string, slug?: string) => void;
}

export const TopApps = ({ isLoading, items, onAppClick }: TopAppsProps) => {
  const { t } = useTranslation("catalog");

  return (
    <div className="pb-4">
      <div className="mb-2 flex">
        <h1 className="text-title-1 text-text">{t("MAIN.TOP_RATED")}</h1>
      </div>

      {isLoading || !items ? (
        <AppsListSkeleton />
      ) : (
        <List>
          {items?.map((app, idx) => (
            <AppItem
              key={app.id}
              icon={getImageUrl(app.icon)}
              indent={getIndent(items.length)}
              index={idx}
              isPartner={app.isPartner}
              subtitle={app.subtitle}
              title={app.title}
              onClick={() => onAppClick?.(app.id, app.slug)}
            />
          ))}
        </List>
      )}
    </div>
  );
};
