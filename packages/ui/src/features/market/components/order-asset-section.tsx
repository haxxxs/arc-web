import React from "react";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { Section } from "@/primitives/section";

interface OrderAssetSectionProps {
  isFromAsset?: boolean;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const OrderAssetSection: React.FC<OrderAssetSectionProps> = ({ isFromAsset, title, children, className }) => (
  <Section
    className={className}
    leftIcon={
      isFromAsset ? (
        <SendSquare2Icon className="stroke-accent fill-icon-fill" />
      ) : (
        <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
      )
    }
    title={title}
  >
    {children}
  </Section>
);
