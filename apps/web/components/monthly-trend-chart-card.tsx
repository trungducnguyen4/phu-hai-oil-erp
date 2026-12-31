import React, { useState } from "react";
import { AppIcon } from "./icons";
import { HelpTooltip } from "./help-tooltip";

export interface MonthlyTrendPoint {
  monthKey: string; // e.g. "2026-10"
  label: string; // e.g. "T10/2026"
  revenue: number;
  cost: number;
  profit: number;
}

function formatMillions(val: number): string {
  const m = val / 1_000_000;
  return `${m.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} Tr`;
}

export function MonthlyTrendChartCard({
  points,
  title = "Xu hướng Doanh thu – Chi phí & Lãi gộp theo Tháng"
}: {
  points: MonthlyTrendPoint[];
  title?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!points || points.length === 0) {
    return null;
  }

  const width = 520;
  const height = 210;
  const padLeft = 56;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    ...points.flatMap((p) => [p.revenue, p.cost, Math.max(0, p.profit)]),
    1_000_000
  );
  const niceMax = Math.ceil((maxVal * 1.15) / 100_000_000) * 100_000_000 || maxVal * 1.15;

  const yScale = (v: number) => {
    const clamped = Math.max(0, v);
    return padTop + plotH - (clamped / niceMax) * plotH;
  };

  const groupW = plotW / Math.max(1, points.length);
  const barW = Math.min(34, Math.max(14, groupW * 0.28));
  const barGap = 6;

  const lineCoords = points.map((p, idx) => ({
    x: padLeft + groupW * idx + groupW / 2,
    y: yScale(Math.max(0, p.profit)),
    point: p
  }));

  const linePath = lineCoords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <section className="panel" style={{ marginBottom: 0 }}>
      <div className="subsection" style={{ marginBottom: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <AppIcon name="TrendingUp" size={17} style={{ color: "var(--brand)" }} />
            {title}
            <HelpTooltip text="Biểu đồ kết hợp Cột (Doanh thu & Chi phí) và Đường (Lãi gộp) theo từng tháng giúp theo dõi xu hướng mùa vụ dừa và biên lợi nhuận xưởng." />
          </h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 12, color: "var(--muted)", flexWrap: "wrap" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#9a7248" }} />
            Doanh thu
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#64748b" }} />
            Chi phí &amp; Thu mua
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 14, height: 3, borderRadius: 2, background: "#15803d" }} />
            Lãi gộp
          </span>
        </div>
      </div>

      {/* Live hover summary strip */}
      <div
        style={{
          minHeight: 28,
          marginBottom: 8,
          padding: "5px 12px",
          borderRadius: 8,
          background: "var(--surface-2)",
          border: "1px solid var(--line)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
          fontSize: 12.5,
          fontVariantNumeric: "tabular-nums"
        }}
      >
        {activePoint ? (
          <>
            <strong style={{ color: "var(--ink)" }}>{activePoint.label}</strong>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <span>
                Doanh thu: <strong style={{ color: "#7d5a37" }}>{formatMillions(activePoint.revenue)}</strong>
              </span>
              <span>
                Chi phí: <strong style={{ color: "#475569" }}>{formatMillions(activePoint.cost)}</strong>
              </span>
              <span>
                Lãi gộp:{" "}
                <strong style={{ color: activePoint.profit >= 0 ? "#15803d" : "#b91c1c" }}>
                  {activePoint.profit >= 0 ? "+" : ""}
                  {formatMillions(activePoint.profit)}
                </strong>
              </span>
            </div>
          </>
        ) : (
          <span style={{ color: "var(--muted)" }}>
            Di chuột vào từng tháng trên biểu đồ để xem chi tiết Doanh thu, Chi phí và Lãi gộp.
          </span>
        )}
      </div>

      <div style={{ width: "100%" }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* Horizontal gridlines & Y labels */}
          {gridTicks.map((t) => {
            const val = niceMax * t;
            const y = yScale(val);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={t === 0 ? "#cbd5e1" : "#e2e8f0"}
                  strokeDasharray={t === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {val === 0 ? "0" : formatMillions(val)}
                </text>
              </g>
            );
          })}

          {/* Clustered columns per month */}
          {points.map((p, idx) => {
            const centerX = padLeft + groupW * idx + groupW / 2;
            const revX = centerX - barW - barGap / 2;
            const costX = centerX + barGap / 2;
            const revY = yScale(p.revenue);
            const costY = yScale(p.cost);
            const baseY = yScale(0);
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={p.monthKey}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x={padLeft + groupW * idx + 4}
                  y={padTop}
                  width={Math.max(0, groupW - 8)}
                  height={plotH}
                  rx={6}
                  fill={isHovered ? "rgba(154, 114, 72, 0.08)" : "transparent"}
                />
                <rect
                  x={revX}
                  y={revY}
                  width={barW}
                  height={Math.max(2, baseY - revY)}
                  rx={4}
                  fill="#9a7248"
                  opacity={isHovered ? 1 : 0.88}
                />
                <rect
                  x={costX}
                  y={costY}
                  width={barW}
                  height={Math.max(2, baseY - costY)}
                  rx={4}
                  fill="#64748b"
                  opacity={isHovered ? 0.95 : 0.78}
                />
                <text
                  x={centerX}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={isHovered ? 700 : 600}
                  fill={isHovered ? "#1c1917" : "#475569"}
                >
                  {p.label}
                </text>
              </g>
            );
          })}

          {/* Profit Trend Line */}
          {lineCoords.length >= 2 && (
            <path d={linePath} fill="none" stroke="#15803d" strokeWidth="2.5" strokeLinejoin="round" />
          )}
          {lineCoords.map((c, idx) => (
            <circle
              key={c.point.monthKey}
              cx={c.x}
              cy={c.y}
              r={hoveredIdx === idx ? 5.5 : 4}
              fill="#ffffff"
              stroke="#15803d"
              strokeWidth="2.5"
              style={{ pointerEvents: "none" }}
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
