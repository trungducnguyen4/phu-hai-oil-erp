import React, { useState } from "react";
import { AppIcon } from "./icons";
import { HelpTooltip } from "./help-tooltip";

export interface SupplierMatrixItem {
  supplierName: string;
  batchCount: number;
  totalRawKg: number;
  totalCrudeOilKg: number;
  avgYieldRate: number;
  rating: string;
}

function shortTraderName(name: string): string {
  return name
    .replace(/^Thương lái\s+/i, "")
    .replace(/\s*\([^)]*\)\s*/g, "")
    .trim();
}

export function SupplierMatrixChart({ items }: { items: SupplierMatrixItem[] }) {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  if (!items || items.length === 0) return null;

  const width = 520;
  const height = 270;
  const padLeft = 48;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const tonsList = items.map((i) => i.totalRawKg / 1000);
  const yieldsList = items.map((i) => Number(i.avgYieldRate || 0));

  const minRawTons = Math.min(...tonsList, 0);
  const minTons = minRawTons > 40 ? Math.floor((minRawTons * 0.7) / 10) * 10 : 0;
  const maxTons = Math.ceil((Math.max(...tonsList, 50) * 1.12) / 10) * 10;
  const avgTons = tonsList.reduce((a, b) => a + b, 0) / Math.max(1, tonsList.length);

  const minYield = Math.min(16, Math.floor(Math.min(...yieldsList, 18) - 1.5));
  const maxYield = Math.max(25, Math.ceil(Math.max(...yieldsList, 23) + 2));
  const benchmarkYield = 20;

  const xScale = (tons: number) => padLeft + ((tons - minTons) / (maxTons - minTons)) * plotW;
  const yScale = (y: number) => padTop + plotH - ((y - minYield) / (maxYield - minYield)) * plotH;

  const midX = xScale(avgTons);
  const midY = yScale(benchmarkYield);

  const maxBatches = Math.max(...items.map((i) => i.batchCount), 1);
  const activeItem = items.find((i) => i.supplierName === hoveredName) || null;

  return (
    <section className="panel" style={{ marginBottom: 16 }}>
      <div className="subsection" style={{ marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
          <AppIcon name="BarChart3" size={17} style={{ color: "var(--brand)" }} />
          Ma trận Thương lái: Sản lượng × Tỷ lệ dầu
          <HelpTooltip text="Trục ngang là sản lượng cơm dừa đã mua (Tấn), trục dọc là % thu hồi dầu. Góc trên-phải là thương lái chủ lực (mua nhiều & dầu cao); góc dưới-phải là thương lái mua nhiều nhưng tỷ lệ dầu thấp cần lưu ý." />
        </h3>
      </div>

      {/* Hover detail bar */}
      <div
        style={{
          minHeight: 28,
          marginBottom: 8,
          padding: "5px 10px",
          borderRadius: 8,
          background: "var(--surface-2)",
          border: "1px solid var(--line)",
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
          fontVariantNumeric: "tabular-nums"
        }}
      >
        {activeItem ? (
          <>
            <strong style={{ color: "var(--ink)" }}>{activeItem.supplierName}</strong>
            <span>
              <strong>{(activeItem.totalRawKg / 1000).toFixed(1)} Tấn</strong> ({activeItem.batchCount} mẻ) •{" "}
              <strong style={{ color: activeItem.avgYieldRate >= 20 ? "#15803d" : "#dc2626" }}>
                {activeItem.avgYieldRate}% dầu
              </strong>
            </span>
          </>
        ) : (
          <span style={{ color: "var(--muted)" }}>
            Di chuột vào từng điểm để xem sản lượng &amp; tỷ lệ dầu chi tiết.
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
        {/* Quadrant 1 (Top-Right): Chủ lực — High Volume & High Yield */}
        <rect
          x={midX}
          y={padTop}
          width={Math.max(0, width - padRight - midX)}
          height={Math.max(0, midY - padTop)}
          fill="rgba(21, 128, 61, 0.07)"
        />
        <text x={width - padRight - 6} y={padTop + 13} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#15803d" opacity={0.8}>
          Chủ lực (Mua nhiều • Dầu cao)
        </text>

        {/* Quadrant 2 (Top-Left): Tiềm năng — Low Volume & High Yield */}
        <text x={padLeft + 6} y={padTop + 13} textAnchor="start" fontSize="9.5" fontWeight="600" fill="#7d5a37" opacity={0.8}>
          Tiềm năng (Dầu cao)
        </text>

        {/* Quadrant 4 (Bottom-Right): Cần lưu ý — High Volume & Low Yield */}
        <rect
          x={midX}
          y={midY}
          width={Math.max(0, width - padRight - midX)}
          height={Math.max(0, padTop + plotH - midY)}
          fill="rgba(220, 38, 38, 0.06)"
        />
        <text x={width - padRight - 6} y={padTop + plotH - 6} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#b91c1c" opacity={0.8}>
          Cần lưu ý (Mua nhiều • Dầu thấp)
        </text>

        {/* Outer plot border */}
        <rect x={padLeft} y={padTop} width={plotW} height={plotH} fill="none" stroke="#e2e8f0" />

        {/* Benchmark dashed lines */}
        <line x1={padLeft} y1={midY} x2={width - padRight} y2={midY} stroke="#7d5a37" strokeDasharray="4 4" strokeWidth="1.2" />
        <line x1={midX} y1={padTop} x2={midX} y2={padTop + plotH} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.2" />

        {/* Y-axis labels */}
        {[minYield, benchmarkYield, maxYield].map((val) => (
          <text
            key={val}
            x={padLeft - 6}
            y={yScale(val) + 4}
            textAnchor="end"
            fontSize="10.5"
            fontWeight={val === benchmarkYield ? 700 : 400}
            fill={val === benchmarkYield ? "#7d5a37" : "#64748b"}
          >
            {val}%
          </text>
        ))}

        {/* X-axis labels */}
        <text x={padLeft} y={height - 14} textAnchor="start" fontSize="10.5" fill="#64748b">
          {minTons} Tấn
        </text>
        <text x={midX} y={height - 14} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748b">
          TB {avgTons.toFixed(0)}T
        </text>
        <text x={width - padRight} y={height - 14} textAnchor="end" fontSize="10.5" fill="#64748b">
          {Math.round(maxTons)} Tấn →
        </text>

        {/* Data bubbles (compact nodes + non-overlapping labels) */}
        {items.map((item, idx) => {
          const tons = item.totalRawKg / 1000;
          const cx = xScale(tons);
          const cy = yScale(Number(item.avgYieldRate || 0));
          const r = 4.5 + (item.batchCount / maxBatches) * 3.5;
          const isHovered = hoveredName === item.supplierName;
          const fill =
            item.avgYieldRate >= 22
              ? "#15803d"
              : item.avgYieldRate >= 20
              ? "#9a7248"
              : "#dc2626";

          // Alternate label position slightly if another point is very close above/right
          const hasCloseNeighborAbove = items.some((other, oIdx) => {
            if (oIdx === idx) return false;
            const ox = xScale(other.totalRawKg / 1000);
            const oy = yScale(Number(other.avgYieldRate || 0));
            return Math.abs(ox - cx) < 42 && oy < cy && cy - oy < 26;
          });
          const labelY = hasCloseNeighborAbove ? cy + r + 12 : cy - r - 5;

          return (
            <g
              key={item.supplierName}
              onMouseEnter={() => setHoveredName(item.supplierName)}
              onMouseLeave={() => setHoveredName(null)}
              style={{ cursor: "pointer" }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? r + 2 : r}
                fill={fill}
                fillOpacity={isHovered ? 1 : 0.88}
                stroke="#ffffff"
                strokeWidth="1.8"
              />
              <text
                x={cx}
                y={labelY}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isHovered ? 800 : 700}
                fill="#1c1917"
                stroke="#ffffff"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {shortTraderName(item.supplierName)}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
