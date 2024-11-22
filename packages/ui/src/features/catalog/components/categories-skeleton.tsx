import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { Skeleton } from "@/primitives/skeleton";

export const CategoriesSkeleton = () => (
  <div className="flex flex-col gap-3 pb-4">
    {Array.from({ length: 3 }, (_, index) => (
      <div key={index} className="mt-4 first:mt-0">
        <Skeleton className="mb-2" rounded="lg" size="title-1" />
        <List>
          <ListItem
            leftBottomText={<Skeleton className="m-0.5" rounded="lg" size="caption-1" />}
            leftIcon={<Skeleton className="size-11" rounded="full" />}
            leftTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
            rightBottomText={<Skeleton className="m-0.5 ml-auto" rounded="lg" size="caption-1" />}
            rightTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
          />{" "}
          <ListItem
            leftBottomText={<Skeleton className="m-0.5" rounded="lg" size="caption-1" />}
            leftIcon={<Skeleton className="size-11" rounded="full" />}
            leftTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
            rightBottomText={<Skeleton className="m-0.5 ml-auto" rounded="lg" size="caption-1" />}
            rightTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
          />{" "}
          <ListItem
            leftBottomText={<Skeleton className="m-0.5" rounded="lg" size="caption-1" />}
            leftIcon={<Skeleton className="size-11" rounded="full" />}
            leftTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
            rightBottomText={<Skeleton className="m-0.5 ml-auto" rounded="lg" size="caption-1" />}
            rightTopText={<Skeleton className="m-0.5" rounded="lg" size="base" />}
          />
        </List>
      </div>
    ))}
  </div>
);
