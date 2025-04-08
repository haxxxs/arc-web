import { LoaderIcon } from "@/assets/icons/loader";

interface Comment {
  title: string;
  text: string;
  tgName: string;
  createdAt: string;
  isVisible: boolean;
  details?: string;
}

interface CommentsPageProps {
  comments?: Comment[];
  isLoading: boolean;
  onNewCommentClick: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  formatRelativeTime?: (date: Date | undefined, lang?: string) => string;
}

export const CommentsPage: React.FC<CommentsPageProps> = ({
  comments,
  isLoading,
  onNewCommentClick,
  onLoadMore,
  hasMore,
  formatRelativeTime,
}) => {
  const formatCommentTime = (dateString: string) => {
    if (!formatRelativeTime) return dateString;
    return formatRelativeTime(new Date(dateString));
  };

  if (isLoading) {
    // TODO:вынести в скелетон 
    return (
      <div className="animate-pulse">
        {[...Array(3)].map((_) => (
          <div key={_} className="bg-background-secondary mb-4 rounded-2xl p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="bg-background h-8 w-8 rounded-full" />
              <div className="flex-1">
                <div className="bg-background h-4 w-24 rounded" />
              </div>
            </div>
            <div className="bg-background mb-2 h-4 w-3/4 rounded" />
            <div className="bg-background h-4 w-full rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <div className="flex-1">
        <div className="mb-4 flex items-end justify-between">
          <h1 className="text-title-1 text-text font-medium">Comments</h1>
          <button className="text-headline text-accent font-medium" type="button" onClick={onNewCommentClick}>
            New Comment
          </button>
        </div>

        {comments?.map((item) => (
          <div key={item.title} className={`${!item.isVisible ? 'bg-[#E2F3FC] dark:bg-[#173746]' : 'bg-background-secondary'} rounded-2xl p-4 mb-4 last:mb-0`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                <span className="text-white text-sm">{item.tgName.charAt(0)}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={`text-headline font-medium ${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.tgName}</span>
                  {(() => {
                    if (item.isVisible) {
                      return <span className="text-text-secondary">{formatCommentTime(item.createdAt)}</span>;
                    } else if (item.details) {
                      return (
                        <div className="flex items-center gap-2">
                          <div className="h-6 px-2 gap-1 rounded-[8px] bg-[#FE3939]/5 flex items-center text-negative text-subhead justify-center">
                            Rejected
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-6 gap-1 rounded-[8px] bg-[#818C99]/10 flex items-center text-text-secondary text-subhead justify-center">
                            Review
                            <LoaderIcon className="stroke-accent animate-spin" />
                          </div>
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            </div>
            <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
            <h3 className={`font-medium pt-2 mb-2 ${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.title}</h3>
            <p className={`${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.text}</p>
            {item.details && (
              <button className="w-full mt-3 p-3 bg-[#FE3939]/5 rounded-lg border border-black/5 dark:border-white/5" type="button">
                <p className="text-subhead text-negative font-medium">
                  Change
                </p>
              </button>
            )}
          </div>
        ))}
      </div>

      {hasMore && (
        <button
          className="bg-background-secondary text-accent mb-4 w-full rounded-2xl px-4 py-3 font-medium"
          type="button"
          onClick={onLoadMore}
        >
          Load More
        </button>
      )}
    </div>
  );
};
