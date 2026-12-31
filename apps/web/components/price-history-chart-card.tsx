import React, { useState } from "react";
import { AppIcon } from "./icons";
import { HelpTooltip } from "./help-tooltip";

export interface MonthlyPricePoint {
  monthKey: string;
  label: string;
  copraBuyAvg: number | null;
  crudeOilSellAvg: number | null;
  filteredOilSellAvg: number | null;
  mealSellAvg: number | null;
}

function formatPrice(val: number | null): string {
  if (val === null || !Number.isFinite(val) || val <= 0) return "—";
  return `${Math.round(val).toLocaleString("vi-VN")} đ/kg`;
}

function calcDeltaPct(curr: number | null, prev: number | null): number | null {
  if (!curr || !prev || prev <= 0) return null;
  return ((curr - prev) / prev) * 100;
}

export function PriceHistoryChartCard({
  points,
  mode = "OIL"
}: {
  points: MonthlyPricePoint[];
  mode?: "OIL" | "COPRA_MEAL";
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!points || points.length === 0) return null;

  const isOil = mode === "OIL";
  const cardTitle = isOil ? "Giá bán Dầu (Thô & Lọc)" : "Giá thu Cơm dừa & bán Cám";
  const series = isOil
    ? [
        { key: "crudeOilSellAvg" as const, label: "Bán Dầu thô", color: "#9a7248" },
        { key: "filteredOilSellAvg" as const, label: "Bán Dầu lọc", color: "#15803d" }
      ]
    : [
        { key: "copraBuyAvg" as const, label: "Thu mua Cơm dừa", color: "#0284c7" },
        { key: "mealSellAvg" as const, label: "Bán Cám dừa", color: "#d97706" }
      ];

  const allVals = points
    .flatMap((p) => series.map((s) => p[s.key]))
    .filter((v): v is number => v !== null && v > 0);

  const rawMin = allVals.length > 0 ? Math.min(...allVals) : 0;
  const rawMax = allVals.length > 0 ? Math.max(...allVals) : 10000;
  const pad = Math.max(rawMax * 0.08, (rawMax - rawMin) * 0.25, 500);
  const minY = Math.max(0, Math.floor((rawMin - pad) / 500) * 500);
  const maxY = Math.ceil((rawMax + pad) / 500) * 500;
  const spanY = Math.max(1000, maxY - minY);

  const width = 420;
  const height = 185;
  const padLeft = 58;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xScale = (idx: number) =>
    points.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (points.length - 1)) * plotW;
  const yScale = (v: number) => padTop + plotH - ((v - minY) / spanY) * plotH;

  const gridTicks = [0, 0.5, 1];
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1];
  const prevPoint = points.length >= 2 ? points[points.length - 2] : null;
  const latestPoint = points[points.length - 1];

  const summaryItems = isOil
    ? [
        { label: "Bán Dầu thô", curr: latestPoint.crudeOilSellAvg, prev: prevPoint?.crudeOilSellAvg ?? null, color: "#9a7248" },
        { label: "Bán Dầu lọc", curr: latestPoint.filteredOilSellAvg, prev: prevPoint?.filteredOilSellAvg ?? null, color: "#15803d" }
      ]
    : [
        { label: "Thu mua Cơm dừa", curr: latestPoint.copraBuyAvg, prev: prevPoint?.copraBuyAvg ?? null, color: "#0284c7" },
        { label: "Bán Cám dừa", curr: latestPoint.mealSellAvg, prev: prevPoint?.mealSellAvg ?? null, color: "#d97706" }
      ];

  return (
    <section className="panel" style={{ marginBottom: 0 }}>
      <div className="subsection" style={{ marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, display: "flex", alignItems: "center", gap: 7 }}>
          <AppIcon name="TrendingUp" size={16} style={{ color: "var(--brand)" }} />
          {cardTitle}
          <HelpTooltip text="Đơn giá bình quân gia quyền theo từng tháng (Tổng thành tiền / Tổng số kg)." />
        </h3>
      </div>

      {/* 2 compact latest-price delta badges */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, marginBottom: 10 }}>
        {summaryItems.map((s) => {
          const delta = calcDeltaPct(s.curr, s.prev);
          return (
            <div
              key={s.label}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8
              }}
            >
              <div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.color }} />
                  {s.label}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                  {formatPrice(s.curr)}
                </div>
              </div>
              {delta !== null && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 999,
                    fontVariantNumeric: "tabular-nums",
                    background: delta >= 0 ? "#ecfdf5" : "#fef2f2",
                    color: delta >= 0 ? "#047857" : "#b91c1c"
                  }}
                >
                  {delta >= 0 ? "+" : ""}
                  {delta.toFixed(1)}%
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Hover bar */}
      <div
        style={{
          minHeight: 26,
          marginBottom: 6,
          padding: "4px 10px",
          borderRadius: 6,
          background: "#f8fafc",
          border: "1px solid var(--line)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
          fontSize: 12,
          fontVariantNumeric: "tabular-nums"
        }}
      >
        <strong style={{ color: "var(--ink)" }}>{activePoint.label}</strong>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {series.map((s) => (
            <span key={s.key} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }} />
              {s.label}: <strong style={{ color: "var(--ink)" }}>{formatPrice(activePoint[s.key])}</strong>
            </span>
          ))}
        </div>
      </div>

      <div style={{ width: "100%" }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
          {gridTicks.map((t) => {
            const val = minY + spanY * t;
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
                  {Math.round(val).toLocaleString("vi-VN")} đ
                </text>
              </g>
            );
          })}

          {/* Lines & points */}
          {series.map((s) => {
            const validCoords = points
              .map((p, idx) => ({ idx, val: p[s.key], x: xScale(idx), y: p[s.key] ? yScale(p[s.key]!) : null }))
              .filter((c): c is { idx: number; val: number; x: number; y: number } => c.y !== null && c.val !== null);

            const pathD = validCoords
              .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
              .join(" ");

            return (
              <g key={s.key}>
                {validCoords.length >= 2 && (
                  <path d={pathD} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
                )}
                {validCoords.map((c) => (
                  <g
                    key={c.idx}
                    onMouseEnter={() => setHoveredIdx(c.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={hoveredIdx === c.idx ? 5.5 : 4}
                      fill="#ffffff"
                      stroke={s.color}
                      strokeWidth="2.5"
                    />
                    <text
                      x={c.x}
                      y={c.y - 9}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={700}
                      fill={s.color}
                      stroke="#ffffff"
                      strokeWidth="3"
                      paintOrder="stroke"
                    >
                      {Math.round(c.val).toLocaleString("vi-VN")}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* X labels */}
          {points.map((p, idx) => (
            <text
              key={p.monthKey}
              x={xScale(idx)}
              y={height - 10}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight={hoveredIdx === idx ? 700 : 600}
              fill={hoveredIdx === idx ? "#1c1917" : "#475569"}
            >
              {p.label}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
}
