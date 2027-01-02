import React from "react";
import { AppIcon } from "./icons";
import { Button } from "./ui/button";

export type PeriodFilterValue = "1M" | "3M" | "6M" | "ALL";

export interface PeriodFilterProps {
  value: PeriodFilterValue;
  onChange: (val: PeriodFilterValue) => void;
  startDate?: string;
  endDate?: string;
}

export function PeriodFilter({ value, onChange, startDate, endDate }: PeriodFilterProps) {
  const options: { id: PeriodFilterValue; label: string; desc: string }[] = [
    { id: "1M", label: "1 Tháng", desc: "T11/2026 (Tháng gần nhất)" },
    { id: "3M", label: "3 Tháng", desc: "T9 - T11/2026 (Quý 4)" },
    { id: "6M", label: "6 Tháng", desc: "T6 - T11/2026 (Nửa năm)" },
    { id: "ALL", label: "Toàn bộ", desc: "Tất cả kỳ sản xuất" }
  ];

  return (
    <div className="inline-flex items-center rounded-lg border border-solid border-border bg-card p-1 shadow-xs">
      <div className="mr-1 flex items-center border-r border-solid border-border px-2 text-xs font-bold text-primary">
        <AppIcon name="Clock" size={14} style={{ marginRight: 4 }} />
        Kỳ báo cáo:
      </div>
      <div className="inline-flex items-center gap-0.5">
        {options.map((opt) => {
          const isActive = value === opt.id;
          return (
            <Button
              key={opt.id}
              type="button"
              variant={isActive ? "default" : "ghost"}
              size="sm"
              title={opt.desc}
              onClick={() => onChange(opt.id)}
              className="h-7 rounded-md px-2.5 text-xs"
            >
              {opt.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Helper utility to filter date-based items by period
 * Reference date anchor: 2026-11-21 (current operational date)
 */
export function filterByPeriod<T>(
  items: T[],
  getDate: (item: T) => string | Date,
  period: PeriodFilterValue
): T[] {
  if (period === "ALL") return items;

  const anchor = new Date("2026-11-22T00:00:00.000Z");
  let monthsBack = 1;
  if (period === "3M") monthsBack = 3;
  if (period === "6M") monthsBack = 6;

  const threshold = new Date(anchor);
  threshold.setMonth(threshold.getMonth() - monthsBack);

  return items.filter((item) => {
    const raw = getDate(item);
    if (!raw) return true;
    const d = new Date(raw);
    return d >= threshold;
  });
}
