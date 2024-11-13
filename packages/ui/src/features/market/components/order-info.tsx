import React from "react";

export const OrderInfo: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
  <div className="flex w-full justify-start">
    <div className="text-text-secondary w-1/5">{label}</div>
    <div className="w-4/5">{value}</div>
  </div>
);
