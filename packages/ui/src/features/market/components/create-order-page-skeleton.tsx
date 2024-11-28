import { Section } from "@/primitives/section";
import { Skeleton } from "@/primitives/skeleton";

export const CreateOrderSkeleton = () => (
  <>
    <Section title={<Skeleton className="w-32" rounded="md" size="title-1" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-0">
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" rounded="md" size="base" />
          <Skeleton className="w-24" rounded="md" size="base" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" rounded="md" size="base" />
          <Skeleton className="w-24" rounded="md" size="base" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <Skeleton className="w-32" rounded="md" size="base" />
          <Skeleton className="w-24" rounded="md" size="base" />
        </div>
      </div>
    </Section>
    <Section title={<Skeleton className="w-32" rounded="md" size="title-1" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-[46px] w-[46px]" rounded="full" />
              <Skeleton className="w-24" rounded="md" size="title-2" />
            </div>
            <Skeleton className="w-12" rounded="md" size="title-2" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="w-40" rounded="md" size="base" />
            <Skeleton className="w-12" rounded="md" size="base" />
          </div>
        </div>
      </div>
    </Section>
    <Section title={<Skeleton className="w-32" rounded="md" size="title-1" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-[46px] w-[46px]" rounded="full" />
              <Skeleton className="w-24" rounded="md" size="title-2" />
            </div>
            <Skeleton className="w-12" rounded="md" size="title-2" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="w-40" rounded="md" size="base" />
            <Skeleton className="w-12" rounded="md" size="base" />
          </div>
        </div>
      </div>
    </Section>
  </>
);
