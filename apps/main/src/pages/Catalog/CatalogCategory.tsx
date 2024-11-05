import { useParams } from "react-router-dom";

import { CategoryPage } from "@arc/ui/features/catalog/category-page";

import { useApps } from "@/api/architecton/useApps";

export const CatalogCategory: React.FC = () => {
  const { id } = useParams();

  const { data } = useApps(undefined, id);

  if (!data?.categories[0]) {
    // TODO: красивая 404
    return null;
  }

  return <CategoryPage title={data?.categories[0].title} apps={data?.categories[0].apps} />;
};
