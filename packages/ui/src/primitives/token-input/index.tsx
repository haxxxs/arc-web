import { forwardRef, useMemo } from "react";

import { cn } from "@/utils/cn";

interface TokenAmountInputProps {
  className?: string;
  disableStyle?: boolean;
  value: string;
  decimals?: number;
  placeholder?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;

  // eslint-disable-next-line react/no-unused-prop-types
  ref?: React.Ref<HTMLInputElement> | string;
}

export const TokenAmountInput: React.FC<TokenAmountInputProps> = forwardRef<HTMLInputElement, TokenAmountInputProps>(
  ({ className, disableStyle = false, onChange, value, decimals = 9, placeholder, onBlur }, ref) => {
    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      let newValue = event.target.value;

      newValue = newValue.replace(",", ".");

      newValue = newValue.replace(/^0+(?=\d)/, "");

      if (newValue === "") {
        newValue = "0";
      }

      const regex = new RegExp(`^(\\d*\\.?\\d{0,${decimals}})$`);

      if (regex.test(newValue) || newValue === "") {
        onChange?.(newValue);
      }
    };

    const style = useMemo(() => {
      if (disableStyle) return {};

      const fontSize = value.length < 10 ? 40 : 40 - (value.length - 10);

      return {
        width: `${value.length}ch`,
        lineHeight: 1,
        fontSize: fontSize > 30 ? fontSize : "30px",
      };
    }, [value, disableStyle]);

    if (!onChange) {
      return (
        <span ref={ref} className={cn("min-w-[1ch]", className)} style={style}>
          {value || "0"}
        </span>
      );
    }

    return (
      <input
        ref={ref}
        autoComplete="off"
        autoCorrect="off"
        className={cn("min-w-[1ch]", className)}
        inputMode="decimal"
        placeholder={placeholder ?? "0"}
        spellCheck="false"
        style={style}
        type="text"
        value={value}
        onBlur={onBlur}
        onChange={handleInputChange}
      />
    );
  },
);

TokenAmountInput.displayName = "TokenAmountInput";
