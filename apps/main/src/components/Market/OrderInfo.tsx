import React from "react";

export const OrderInfo: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-start">
    <div className="text-text-secondary w-1/5">{label}</div>
    <div className="grow">{value}</div>
  </div>
);
