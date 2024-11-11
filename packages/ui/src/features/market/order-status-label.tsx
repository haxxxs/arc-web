import React from "react";

export const StatusLabel: React.FC<{ label?: string; icon: React.ReactNode }> = ({ label, icon }) => (
  <div className="text-text-secondary flex items-center gap-0.5 rounded-lg bg-black/5 px-2 pb-0.5 pt-1 text-base dark:bg-white/5">
    <div>{label}</div>
    {icon}
  </div>
);
