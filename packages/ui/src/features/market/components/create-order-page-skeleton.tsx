import { Section } from "@/primitives/section";
import { Skeleton } from "@/primitives/skeleton";

export const CreateOrderSkeleton = () => (
  <>
    <Section title={<Skeleton className="w-32" size="title-1" rounded="md" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-0">
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" size="base" rounded="md" />
          <Skeleton className="w-24" size="base" rounded="md" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" size="base" rounded="md" />
          <Skeleton className="w-24" size="base" rounded="md" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" size="base" rounded="md" />
          <Skeleton className="w-24" size="base" rounded="md" />
        </div>
      </div>
    </Section>
    <Section title={<Skeleton className="w-32" size="title-1" rounded="md" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12" rounded="full" />
              <Skeleton className="w-24" size="title-2" rounded="md" />
            </div>
            <Skeleton className="w-12" size="title-2" rounded="md" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="w-40" size="base" rounded="md" />
            <Skeleton className="w-12" size="base" rounded="md" />
          </div>
        </div>
      </div>
    </Section>
    <Section title={<Skeleton className="w-32" size="title-1" rounded="md" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12" rounded="full" />
              <Skeleton className="w-24" size="title-2" rounded="md" />
            </div>
            <Skeleton className="w-12" size="title-2" rounded="md" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="w-40" size="base" rounded="md" />
            <Skeleton className="w-12" size="base" rounded="md" />
          </div>
        </div>
      </div>
    </Section>
  </>
);
