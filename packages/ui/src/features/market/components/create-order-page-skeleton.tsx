import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

interface CreateOrderSkeletonProps {
  translate?: (key: string, options?: any) => string;
}

export const CreateOrderSkeleton = ({ translate }: CreateOrderSkeletonProps) => (
  <>
    <Section title={<div className="bg-background-secondary w-32 animate-pulse rounded-md p-2" />}>
      <List className="p-0">
        <div className="flex grow items-center justify-between px-4 py-3">
          <div className="w-32 animate-pulse rounded-md bg-gray-200 p-2" />
          <div className="w-24 animate-pulse rounded-md bg-gray-200 p-2" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <div className="w-32 animate-pulse rounded-md bg-gray-200 p-2" />
          <div className="w-24 animate-pulse rounded-md bg-gray-200 p-2" />
        </div>
        <div className="flex grow items-center justify-between px-4 py-3">
          <div className="w-32 animate-pulse rounded-md bg-gray-200 p-2" />
          <div className="w-24 animate-pulse rounded-md bg-gray-200 p-2" />
        </div>
      </List>
    </Section>
    <Section title={<div className="bg-background-secondary w-32 animate-pulse rounded-md p-2" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />
              <div className="w-24 animate-pulse rounded-md bg-gray-200 p-2" />
            </div>
            <div className="w-12 animate-pulse rounded-md bg-gray-200 p-2" />
          </div>
          <div className="flex items-center justify-between">
            <div className="w-40 animate-pulse rounded-md bg-gray-200 p-2" />
            <div className="w-12 animate-pulse rounded-md bg-gray-200 p-2" />
          </div>
        </div>
      </div>
    </Section>
    <Section title={<div className="bg-background-secondary w-24 animate-pulse rounded-md p-2" />}>
      <div className="bg-background-secondary w-full animate-pulse rounded-2xl p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />
              <div className="w-24 animate-pulse rounded-md bg-gray-200 p-2" />
            </div>
            <div className="w-12 animate-pulse rounded-md bg-gray-200 p-2" />
          </div>
          <div className="flex items-center justify-between">
            <div className="w-40 animate-pulse rounded-md bg-gray-200 p-2" />
            <div className="w-12 animate-pulse rounded-md bg-gray-200 p-2" />
          </div>
        </div>
      </div>
    </Section>
  </>
);
