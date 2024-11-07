import React from "react";

interface AppIconProps {
  className?: string;
  style?: React.CSSProperties;
  borderRadius?: string;
}

const AppIcon: React.FC<AppIconProps> = ({ className, style, borderRadius }) => (
  <div
    className={`bg-partner-animation animate-gradientAnimation bg-200 absolute inset-0 bg-blend-soft-light ${className}`}
    style={{ ...style, borderRadius }}
  />
);

export default AppIcon;
