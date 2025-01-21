import { useCallback, useEffect, useRef } from "react";

import { LoaderIcon } from "@arc/ui/icons/loader";

interface InfinityScrollParams {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: CallableFunction;
  needToReload?: boolean;
}

export const useInfinityScroll = ({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  needToReload,
}: InfinityScrollParams) => {
  const observerRef = useRef<HTMLDivElement | null>(null);

  const handleObserver: IntersectionObserverCallback = useCallback(
    (entries) => {
      const target = entries[0];
      if (target?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  );

  useEffect(() => {
    if (observerRef.current) {
      const observer = new IntersectionObserver(handleObserver, {
        root: null,
        rootMargin: "0px",
        threshold: 1.0,
      });
      observer.observe(observerRef.current);

      return () => {
        observer.disconnect();
      };
    }
    return undefined;
  }, [handleObserver, needToReload]);

  return {
    LoaderComponent: (
      <div ref={observerRef} className="flex w-full items-center justify-center p-4 text-center">
        {isFetchingNextPage && <LoaderIcon className="stroke-accent h-9 w-9 animate-spin" />}
      </div>
    ),
  };
};
