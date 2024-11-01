import { type Meta, type StoryObj } from "@storybook/react";

import { Skeleton } from ".";
import { List } from "../list";
import { ListItem } from "../list-item";

const meta: Meta<typeof Skeleton> = {
  component: Skeleton,

  argTypes: {
    className: { control: "text" },
    rounded: { control: "select", options: ["none", "sm", "md", "lg", "full"] },
    size: { control: "text" },
  },
  render: (args) => (
    <div className="flex items-center space-x-4">
      <Skeleton className="size-12 rounded-full" {...args} />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" {...args} />
        <Skeleton className="h-4 w-[200px]" {...args} />
      </div>
    </div>
  ),
};

export default meta;

type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {};

export const LoadingListItem: Story = {
  render: (args) => (
    <ListItem
      leftIcon={<Skeleton {...args} rounded="full" className="size-11" />}
      leftTopText={<Skeleton {...args} rounded="lg" size="base" className="m-0.5" />}
      leftBottomText={<Skeleton {...args} rounded="lg" size="caption-1" className="m-0.5" />}
      rightTopText={<Skeleton {...args} rounded="lg" size="base" className="m-0.5" />}
      rightBottomText={<Skeleton {...args} rounded="lg" size="caption-1" className="m-0.5 ml-auto" />}
    />
  ),
};

export const LoadingList: Story = {
  render: (args) => (
    <List className="w-[300px]">
      <ListItem
        leftIcon={<Skeleton rounded="full" className="size-11" />}
        leftTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        leftBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5" />}
        rightTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        rightBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5 ml-auto" />}
        withSeparator
      />
      <ListItem
        leftIcon={<Skeleton rounded="full" className="size-11" />}
        leftTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        leftBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5" />}
        rightTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        rightBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5 ml-auto" />}
        withSeparator
      />
      <ListItem
        leftIcon={<Skeleton rounded="full" className="size-11" />}
        leftTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        leftBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5" />}
        rightTopText={<Skeleton rounded="lg" size="base" className="m-0.5" />}
        rightBottomText={<Skeleton rounded="lg" size="caption-1" className="m-0.5 ml-auto" />}
        withSeparator
      />
    </List>
  ),
};
