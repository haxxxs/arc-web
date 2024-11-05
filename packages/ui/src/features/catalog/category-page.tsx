import { ArrowRightIcon } from "@/assets/icons/arrow-right";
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
}

export const CategoryPage: React.FC<CategoryPageProps> = ({ title, apps }) => (
  <div className="pb-4">
    <div className="my-4 flex items-end justify-between">
      <h1 className="text-title-1">{title}</h1>
    </div>

    <List>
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
