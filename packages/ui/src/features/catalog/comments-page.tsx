interface Comment {
  title: string;
  text: string;
  tgName: string;
  createdAt: string;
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

        {comments?.map((comment) => (
          <div key={comment.title} className="bg-background-secondary mb-4 rounded-2xl p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="bg-accent flex h-8 w-8 items-center justify-center rounded-full">
                <span className="text-sm text-white">{comment.tgName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-headline font-medium">{comment.tgName}</span>
                  <span className="text-text-secondary">{formatCommentTime(comment.createdAt)}</span>
                </div>
              </div>
            </div>
            <h3 className="text-text mb-2 font-medium">{comment.title}</h3>
            <p className="text-text">{comment.text}</p>
          </div>
        ))}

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
    </div>
  );
};
