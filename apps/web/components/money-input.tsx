import React, { useRef } from "react";
import { cn } from "../lib/utils";

export interface MoneyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number | string | null | undefined;
  onValueChange: (val: number) => void;
  allowEmpty?: boolean;
}

function formatVnDots(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function MoneyInput({
  value,
  onValueChange,
  allowEmpty = false,
  style,
  className = "",
  placeholder = "0",
  ...rest
}: MoneyInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const numericStr =
    value === null || value === undefined || value === ""
      ? ""
      : String(Math.round(Number(value) || 0));

  const displayValue =
    numericStr === "" || (allowEmpty && numericStr === "0") ? "" : formatVnDots(numericStr);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    const raw = el.value;
    const cursor = el.selectionStart ?? raw.length;
    const digitsBeforeCursor = raw.slice(0, cursor).replace(/\D/g, "").length;

    const cleanDigits = raw.replace(/\D/g, "");
    const nextNum = cleanDigits ? Number(cleanDigits) : 0;
    onValueChange(nextNum);

    const formatted = cleanDigits ? formatVnDots(cleanDigits) : "";
    requestAnimationFrame(() => {
      if (!inputRef.current) return;
      let nextPos = 0;
      let seen = 0;
      while (nextPos < formatted.length && seen < digitsBeforeCursor) {
        if (/\d/.test(formatted[nextPos])) seen += 1;
        nextPos += 1;
      }
      inputRef.current.setSelectionRange(nextPos, nextPos);
    });
  };

  return (
    <input
      {...rest}
      ref={inputRef}
      type="text"
      inputMode="numeric"
      value={displayValue}
      placeholder={placeholder}
      onChange={handleChange}
      className={cn(
        "flex h-9 w-full rounded-lg border border-solid border-input bg-card px-3 py-1.5 text-[13.5px] text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 tabular-nums",
        className
      )}
      style={{
        textAlign: "right",
        fontVariantNumeric: "tabular-nums",
        ...style
      }}
    />
  );
}
