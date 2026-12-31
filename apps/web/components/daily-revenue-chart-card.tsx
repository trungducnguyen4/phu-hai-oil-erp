import React, { useMemo, useState } from "react";

interface SalesRecord {
  voucherDate?: string;
  totalAmount?: number;
}

interface DailyRevenueChartCardProps {
  sales: SalesRecord[];
}

function getNiceMax(rawMax: number): number {
  if (rawMax <= 0) return 100_000_000;
  const millions = rawMax / 1_000_000;
  // Choose a nice multiple of 4 in millions so the 4 grid intervals are clean integers
  const stepCandidates = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500];
  for (const step of stepCandidates) {
    if (step * 4 >= millions) return step * 4 * 1_000_000;
  }
  const step = Math.ceil(millions / 4 / 100) * 100;
  return step * 4 * 1_000_000;
}

function formatAxisLabel(vnd: number): string {
  if (vnd === 0) return "0";
  if (vnd >= 1_000_000_000) {
    const ty = vnd / 1_000_000_000;
    return `${Number.isInteger(ty) ? ty : ty.toFixed(1).replace(".", ",")} Tỷ`;
  }
  const tr = vnd / 1_000_000;
  return `${Number.isInteger(tr) ? tr : tr.toFixed(1).replace(".", ",")} Tr`;
}

export function DailyRevenueChartCard({ sales }: DailyRevenueChartCardProps) {
  // Collect available YYYY-MM months from sales data, sorted descending
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const s of sales) {
      if (s.voucherDate && /^\d{4}-\d{2}/.test(s.voucherDate)) {
        set.add(s.voucherDate.slice(0, 7));
      }
    }
    const list = Array.from(set).sort((a, b) => b.localeCompare(a));
    if (list.length === 0) {
      const now = new Date();
      list.push(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    }
    return list;
  }, [sales]);

  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const activeMonth = selectedMonth && availableMonths.includes(selectedMonth) ? selectedMonth : availableMonths[0];

  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const { days, maxVal, monthTotal, monthCount } = useMemo(() => {
    const [yearStr, monthStr] = activeMonth.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const daysInMonth = new Date(year, month, 0).getDate();

    const buckets = Array.from({ length: daysInMonth }, (_, idx) => ({
      day: idx + 1,
      label: `${String(idx + 1).padStart(2, "0")}/${monthStr}`,
      fullDate: `${String(idx + 1).padStart(2, "0")}/${monthStr}/${yearStr}`,
      amount: 0,
      count: 0
    }));

    let total = 0;
    let count = 0;
    for (const s of sales) {
      if (!s.voucherDate || !s.voucherDate.startsWith(activeMonth)) continue;
      const dayNum = Number(s.voucherDate.slice(8, 10));
      if (dayNum >= 1 && dayNum <= daysInMonth) {
        const amt = Number(s.totalAmount || 0);
        buckets[dayNum - 1].amount += amt;
        buckets[dayNum - 1].count += 1;
        total += amt;
        count += 1;
      }
    }

    const rawMax = buckets.reduce((m, b) => Math.max(m, b.amount), 0);
    return {
      days: buckets,
      maxVal: getNiceMax(rawMax),
      monthTotal: total,
      monthCount: count
    };
  }, [sales, activeMonth]);

  const ticks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];
  const hoveredBucket = hoveredDay !== null ? days[hoveredDay - 1] : null;

  return (
    <div className="panel" style={{ padding: "16px 20px", marginTop: 16 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          paddingBottom: 12,
          marginBottom: 16,
          borderBottom: "1px solid var(--line)"
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--ink)" }}>Doanh thu</h3>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Tổng tháng {activeMonth.slice(5)}/{activeMonth.slice(0, 4)}:{" "}
            <strong className="tabular-nums" style={{ color: "var(--ink)" }}>
              {monthTotal.toLocaleString("vi-VN")} đ
            </strong>{" "}
            ({monthCount} hóa đơn)
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label htmlFor="daily-rev-month" style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
            Tháng:
          </label>
          <select
            id="daily-rev-month"
            value={activeMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{
              padding: "5px 10px",
              borderRadius: 7,
              border: "1px solid var(--line)",
              background: "var(--surface)",
              color: "var(--ink)",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                Tháng {m.slice(5)}/{m.slice(0, 4)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart Area */}
      <div style={{ position: "relative", width: "100%", overflowX: "auto", paddingTop: 10 }}>
        <div style={{ minWidth: 680, position: "relative" }}>
          {/* Gridlines + Y-axis labels */}
          <div style={{ position: "relative", height: 220, display: "flex" }}>
            {/* Y-Axis */}
            <div
              style={{
                width: 56,
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                paddingRight: 10,
                textAlign: "right",
                fontSize: 11.5,
                color: "var(--muted)"
              }}
              className="tabular-nums"
            >
              {ticks.map((t, i) => (
                <span key={i} style={{ lineHeight: 1, transform: "translateY(-4px)" }}>
                  {formatAxisLabel(t)}
                </span>
              ))}
            </div>

            {/* Plot Area */}
            <div style={{ flex: 1, position: "relative", borderBottom: "1px solid var(--line)" }}>
              {/* Horizontal dashed gridlines */}
              {ticks.slice(0, 4).map((_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: `${(i / 4) * 100}%`,
                    borderTop: "1px dashed #e2e8f0",
                    pointerEvents: "none"
                  }}
                />
              ))}

              {/* Bars */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 5,
                  padding: "0 4px"
                }}
              >
                {days.map((b) => {
                  const pct = maxVal > 0 ? (b.amount / maxVal) * 100 : 0;
                  const isHovered = hoveredDay === b.day;
                  return (
                    <div
                      key={b.day}
                      onMouseEnter={() => setHoveredDay(b.day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      style={{
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        cursor: b.amount > 0 ? "pointer" : "default",
                        position: "relative"
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          maxWidth: 34,
                          height: b.amount > 0 ? `${Math.max(pct, 1.5)}%` : "0%",
                          background: isHovered ? "var(--brand)" : "#f4a962",
                          borderRadius: "4px 4px 0 0",
                          transition: "background 0.15s ease, height 0.25s ease"
                        }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Hover Tooltip */}
              {hoveredBucket && (
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 10,
                    background: "#1c1917",
                    color: "#ffffff",
                    padding: "7px 12px",
                    borderRadius: 8,
                    fontSize: 12,
                    boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
                    pointerEvents: "none",
                    zIndex: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 10
                  }}
                >
                  <span style={{ color: "#d6d3d1", fontWeight: 600 }}>{hoveredBucket.fullDate}</span>
                  <strong className="tabular-nums" style={{ color: "#fbbf24" }}>
                    {hoveredBucket.amount.toLocaleString("vi-VN")} đ
                  </strong>
                  <span style={{ color: "#a8a29e", fontSize: 11 }}>({hoveredBucket.count} HĐ)</span>
                </div>
              )}
            </div>
          </div>

          {/* X-Axis Labels */}
          <div style={{ display: "flex", paddingLeft: 56, marginTop: 6 }}>
            <div style={{ flex: 1, display: "flex", gap: 5, padding: "0 4px" }}>
              {days.map((b) => (
                <div
                  key={b.day}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: 10.5,
                    color: hoveredDay === b.day ? "var(--ink)" : "var(--muted)",
                    fontWeight: hoveredDay === b.day ? 700 : 400,
                    whiteSpace: "nowrap"
                  }}
                  className="tabular-nums"
                >
                  {b.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
