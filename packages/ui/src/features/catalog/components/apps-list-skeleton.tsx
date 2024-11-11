import { List } from "@/primitives/list";
import { Skeleton } from "@/primitives/skeleton";
import { getImageUrl } from "@/utils/get-image-url";

import { AppItem } from "./app-item";

export const AppsListSkeleton = () => (
  <List>
    {Array.from({ length: 50 }, (_, index) => (
      <AppItem
        key={index}
        icon={getImageUrl(null)}
        indent="md"
        index={index}
        subtitle={<Skeleton className="m-0.5 w-20" rounded="lg" size="subhead" />}
        title={<Skeleton className="m-0.5 w-32" rounded="lg" size="headline" />}
      />
    ))}
  </List>
);
