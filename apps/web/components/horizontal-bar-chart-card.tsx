import React, { useState } from "react";
import { AppIcon } from "./icons";
import { HelpTooltip } from "./help-tooltip";

export interface HorizontalBarItem {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  displayValue: string;
  color: string;
  badgeText?: string;
  badgeBg?: string;
  badgeColor?: string;
}

interface HorizontalBarChartCardProps {
  title: string;
  tooltip?: string;
  subtitle?: string;
  items: HorizontalBarItem[];
  maxValue?: number;
  benchmarkValue?: number;
  benchmarkLabel?: string;
  emptyText?: string;
  iconName?: "Trophy" | "Wallet" | "BarChart3";
}

export function HorizontalBarChartCard({
  title,
  tooltip,
  subtitle,
  items,
  maxValue,
  benchmarkValue,
  benchmarkLabel,
  emptyText = "Chưa có dữ liệu để hiển thị biểu đồ.",
  iconName = "BarChart3"
}: HorizontalBarChartCardProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const computedMax =
    maxValue && maxValue > 0
      ? maxValue
      : Math.max(
          benchmarkValue ? benchmarkValue * 1.15 : 0,
          ...items.map((i) => i.value),
          1
        );

  const benchmarkPct =
    benchmarkValue !== undefined && computedMax > 0
      ? Math.min(100, Math.max(0, (benchmarkValue / computedMax) * 100))
      : null;

  return (
    <section className="panel" style={{ marginBottom: 16 }}>
      <div className="subsection" style={{ marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <AppIcon name={iconName} size={17} style={{ color: "var(--brand)" }} />
            {title}
            {tooltip && <HelpTooltip text={tooltip} />}
          </h3>
          {subtitle && (
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{subtitle}</div>
          )}
        </div>
        {benchmarkLabel && (
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "var(--brand-strong)",
              background: "var(--surface-2)",
              border: "1px dashed var(--brand)",
              padding: "3px 10px",
              borderRadius: 999
            }}
          >
            --- {benchmarkLabel}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div style={{ padding: "20px 12px", textAlign: "center", fontSize: 13, color: "var(--muted)" }}>
          {emptyText}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map((item) => {
            const widthPct = Math.min(100, Math.max(2, (item.value / computedMax) * 100));
            const isHovered = hoveredId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(170px, 240px) 1fr minmax(105px, 130px)",
                  gap: 12,
                  alignItems: "center",
                  padding: "6px 8px",
                  borderRadius: 8,
                  background: isHovered ? "var(--surface-2)" : "transparent",
                  transition: "background 0.15s ease"
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "var(--ink)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}
                    title={item.label}
                  >
                    {item.label}
                  </div>
                  {item.sublabel && (
                    <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 1 }}>
                      {item.sublabel}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    position: "relative",
                    height: 10,
                    borderRadius: 999,
                    background: "#f1f5f9",
                    overflow: "visible"
                  }}
                >
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: item.color,
                      opacity: isHovered ? 1 : 0.9,
                      transition: "width 0.3s ease, opacity 0.15s ease"
                    }}
                  />
                  {benchmarkPct !== null && (
                    <div
                      title={benchmarkLabel}
                      style={{
                        position: "absolute",
                        left: `${benchmarkPct}%`,
                        top: -4,
                        bottom: -4,
                        width: 0,
                        borderLeft: "2px dashed #7d5a37",
                        pointerEvents: "none"
                      }}
                    />
                  )}
                </div>

                <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)" }}>
                    {item.displayValue}
                  </div>
                  {item.badgeText && (
                    <span
                      style={{
                        display: "inline-block",
                        marginTop: 2,
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: "1px 6px",
                        borderRadius: 999,
                        background: item.badgeBg || "#f1f5f9",
                        color: item.badgeColor || "#475569"
                      }}
                    >
                      {item.badgeText}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
