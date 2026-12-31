import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { BusinessFeasibilityMetrics, CapitalAsset } from "@domain/types";
import { fetchApi } from "../lib/api";

interface CapitalOverviewBentoProps {
  metrics: BusinessFeasibilityMetrics;
  assets: CapitalAsset[];
}

function fmtTy(vnd: number, decimals = 2): string {
  const abs = Math.abs(vnd);
  const sign = vnd < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(decimals).replace(".", ",")} Tỷ đ`;
  }
  return `${sign}${(abs / 1_000_000).toFixed(1).replace(".", ",")} Tr đ`;
}

function fmtTyShort(vnd: number): string {
  const abs = Math.abs(vnd);
  const sign = vnd < 0 ? "-" : "+";
  if (abs === 0) return "0 đ";
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace(".", ",")} Tỷ`;
  }
  return `${sign}${(abs / 1_000_000).toFixed(1).replace(".", ",")} Tr`;
}

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = Math.max(1, max - min);
  const w = 52;
  const h = 20;
  const d = points
    .map((p, i) => {
      const x = (i / Math.max(1, points.length - 1)) * w;
      const y = h - ((p - min) / range) * (h - 4) - 2;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ flexShrink: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CapitalOverviewBento({ metrics, assets }: CapitalOverviewBentoProps) {
  const capex = metrics.totalCapexInvested || 2_450_000_000;
  const equity = metrics.totalCapitalContributed || 2_950_000_000;
  const committed = metrics.totalCapitalCommitted || equity;
  const workingCap = metrics.totalWorkingCapitalInjected || 500_000_000;
  const monthlyDepr = metrics.monthlyDepreciationTotal || 34_416_667;
  const actualNet3M = metrics.netProfit || 0;
  const actualMonthlyNet = actualNet3M / 3;
  const actualNetMargin = metrics.totalRevenue > 0 ? (actualNet3M / metrics.totalRevenue) * 100 : 0;
  const actualPayback = actualMonthlyNet > 0 ? capex / actualMonthlyNet : 0;

  // Live Simulator State (Right Sidebar) — calibrated for TBA 160kVA (~100 kW continuous, ~120 kWh/ton)
  const [activePreset, setActivePreset] = useState<"actual" | "custom">("actual");
  const [monthlyCopraTons, setMonthlyCopraTons] = useState(180);
  const [oilYieldPct, setOilYieldPct] = useState(21.4);
  const [crudeOilPrice, setCrudeOilPrice] = useState(58500);
  const [filteredOilPrice, setFilteredOilPrice] = useState(67500);
  const [brownBranPrice, setBrownBranPrice] = useState(4500);
  const [whiteBranPrice, setWhiteBranPrice] = useState(7500);
  const [wholeBranPrice, setWholeBranPrice] = useState(3000);
  const [copraAllInCost, setCopraAllInCost] = useState(14500);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [startDate, setStartDate] = useState("2026-09-01");
  const [syncingActual, setSyncingActual] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");

  const isActualLocked = activePreset === "actual";

  const loadRealtimeActual = useCallback(async () => {
    setSyncingActual(true);
    try {
      const [salesRes, purchRes, batchesRes] = await Promise.all([
        fetchApi<any[]>("/sales/invoices").catch(() => []),
        fetchApi<any[]>("/purchasing/invoices").catch(() => []),
        fetchApi<any[]>("/production/batches").catch(() => [])
      ]);

      const avgPrice = (items: any[]) => {
        const valid = items.filter((x) => Number(x.unitPrice || 0) > 0);
        if (!valid.length) return 0;
        const sum = valid.reduce((s, x) => s + Number(x.unitPrice || 0), 0);
        return Math.round(sum / valid.length);
      };

      const sales = Array.isArray(salesRes) ? salesRes : [];
      const purch = Array.isArray(purchRes) ? purchRes : [];
      const batches = Array.isArray(batchesRes) ? batchesRes : [];

      const crudeP = avgPrice(sales.filter((s) => s.productType === "CRUDE_OIL"));
      const filtP = avgPrice(sales.filter((s) => s.productType === "FILTERED_OIL"));
      const brownP = avgPrice(sales.filter((s) => s.productType === "BYPRODUCT_BROWN" || s.productType === "BROWN_BRAN"));
      const whiteP = avgPrice(sales.filter((s) => s.productType === "BYPRODUCT_WHITE" || s.productType === "WHITE_BRAN"));
      const wholeP = avgPrice(sales.filter((s) => s.productType === "BYPRODUCT_WHOLE" || s.productType === "WHOLE_BRAN" || s.productType === "BYPRODUCT"));

      setCrudeOilPrice(crudeP > 0 ? Math.min(150000, crudeP) : 58500);
      setFilteredOilPrice(filtP > 0 ? Math.min(150000, filtP) : 67500);
      setBrownBranPrice(brownP > 0 ? Math.min(20000, brownP) : 4500);
      setWhiteBranPrice(whiteP > 0 ? Math.min(20000, whiteP) : 7500);
      setWholeBranPrice(wholeP > 0 ? Math.min(20000, wholeP) : 3000);

      const rawP = avgPrice(purch.filter((p) => p.costCategory === "RAW_MATERIAL"));
      if (rawP > 0) setCopraAllInCost(Math.min(14000, rawP + 900));

      const validBatches = batches.filter((b) => Number(b.oilYieldRate || 0) > 0);
      if (validBatches.length > 0) {
        const avgYield = validBatches.reduce((s, b) => s + Number(b.oilYieldRate || 0), 0) / validBatches.length;
        setOilYieldPct(Number(Math.min(36, Math.max(10, avgYield)).toFixed(1)));
        const totalKg = validBatches.reduce((s, b) => s + Number(b.rawMaterialKg || 0), 0);
        const estMonthlyTons = Math.round(totalKg / 1000 / 3);
        if (estMonthlyTons >= 10) setMonthlyCopraTons(Math.min(800, estMonthlyTons));
      }

      setLastSyncedAt(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
    } finally {
      setSyncingActual(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("phuhai_capital_start_date");
      if (saved) setStartDate(saved);
    }
    void loadRealtimeActual();
  }, [loadRealtimeActual]);

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    if (typeof window !== "undefined") {
      localStorage.setItem("phuhai_capital_start_date", val);
    }
  };

  const addMonthsLabel = (baseIso: string, offsetMonths: number) => {
    const [yStr, mStr] = (baseIso || "2026-09-01").split("-");
    const baseY = Number(yStr) || 2026;
    const baseM = (Number(mStr) || 9) - 1;
    const d = new Date(baseY, baseM + offsetMonths, 1);
    return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(-2)}`;
  };

  const applyPreset = (preset: "actual" | "custom") => {
    setActivePreset(preset);
    if (preset === "actual") {
      void loadRealtimeActual();
    }
  };

  // Simulated Monthly & Yearly Economics (5 Finished Products)
  const sim = useMemo(() => {
    const copraKg = monthlyCopraTons * 1000;
    const oilKg = copraKg * (oilYieldPct / 100);
    const mealKg = copraKg * 0.72;
    const oilRev = oilKg * 0.5 * crudeOilPrice + oilKg * 0.5 * filteredOilPrice;
    const mealRev = mealKg * 0.303 * brownBranPrice + mealKg * 0.278 * whiteBranPrice + mealKg * 0.419 * wholeBranPrice;
    const totalRev = oilRev + mealRev;
    const varCost = copraKg * copraAllInCost;
    const monthlyNet = totalRev - varCost - monthlyDepr;
    const yearlyNet = monthlyNet * 12;
    const roiPct = capex > 0 ? (yearlyNet / capex) * 100 : 0;
    const marginPct = totalRev > 0 ? (monthlyNet / totalRev) * 100 : 0;
    const paybackMonths = monthlyNet > 0 ? capex / monthlyNet : 0;

    // Sensitivity (±15%) on annual net profit
    const oilPriceDelta = oilRev * 0.15 * 12;
    const yieldDelta = oilRev * 0.15 * 12;
    const copraPriceDelta = copraKg * (copraAllInCost * 0.85) * 0.15 * 12;
    const opexDelta = copraKg * (copraAllInCost * 0.15) * 0.15 * 12;

    return {
      oilKg,
      totalRev,
      monthlyNet,
      yearlyNet,
      roiPct,
      marginPct,
      paybackMonths,
      sensitivities: [
        { label: "Giá bán dầu", neg: -oilPriceDelta, pos: oilPriceDelta },
        { label: "Tỷ lệ thu hồi", neg: -yieldDelta * 0.82, pos: yieldDelta * 0.82 },
        { label: "Giá cơm dừa", neg: -copraPriceDelta, pos: copraPriceDelta },
        { label: "Điện & Nhân công", neg: -opexDelta, pos: opexDelta }
      ]
    };
  }, [monthlyCopraTons, oilYieldPct, crudeOilPrice, filteredOilPrice, brownBranPrice, whiteBranPrice, wholeBranPrice, copraAllInCost, monthlyDepr, capex]);

  // Build T0–T12 Monthly Bar + Cumulative Cashflow Data
  const timeline = useMemo(() => {
    const arr: Array<{ idx: number; label: string; dateLabel: string; isActual: boolean; monthlyCash: number; cumulative: number }> = [];
    let cum = -capex;
    arr.push({ idx: 0, label: "T0", dateLabel: addMonthsLabel(startDate, 0), isActual: true, monthlyCash: -capex * 0.15, cumulative: cum });

    for (let m = 1; m <= 12; m++) {
      const isActual = m <= 3;
      const monthly = isActual ? actualMonthlyNet : sim.monthlyNet;
      cum += monthly;
      arr.push({
        idx: m,
        label: `T${m}`,
        dateLabel: addMonthsLabel(startDate, m),
        isActual,
        monthlyCash: monthly,
        cumulative: cum
      });
    }
    return arr;
  }, [capex, actualMonthlyNet, sim.monthlyNet, startDate]);

  // Chart Y-axis scale
  const chartMin = Math.min(-capex * 1.15, ...timeline.map((t) => Math.min(t.cumulative, t.monthlyCash)));
  const chartMax = Math.max(capex * 2, ...timeline.map((t) => Math.max(t.cumulative, t.monthlyCash))) * 1.12;
  const chartRange = Math.max(1, chartMax - chartMin);

  const svgW = 760;
  const svgH = 252;
  const padL = 56;
  const padR = 20;
  const padT = 28;
  const padB = 40;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const yOf = (val: number) => padT + ((chartMax - val) / chartRange) * plotH;
  const zeroY = yOf(0);
  const stepX = plotW / timeline.length;
  const xOf = (idx: number) => padL + idx * stepX + stepX / 2;

  const linePath = timeline
    .map((t, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(t.cumulative).toFixed(1)}`)
    .join(" ");

  // Break-even x coordinate
  const breakEvenIdx = Math.min(12, Math.max(0.4, actualPayback));
  const breakEvenX = padL + breakEvenIdx * stepX + stepX / 2;

  // Capital Allocation from real assets
  const allocation = useMemo(() => {
    const infra = assets
      .filter((a) => a.category === "INFRASTRUCTURE")
      .reduce((s, a) => s + Number(a.originalCost || 0), 0);
    const machinery = Math.max(0, capex - infra);
    const total = Math.max(1, machinery + infra + workingCap);
    return {
      total,
      items: [
        { label: "Máy móc & Dây chuyền", value: machinery, pct: Math.round((machinery / total) * 100), color: "#292524" },
        { label: "Nhà xưởng & Hạ tầng", value: infra, pct: Math.round((infra / total) * 100), color: "#a67c52" },
        { label: "Vốn xoay vòng", value: workingCap, pct: Math.round((workingCap / total) * 100), color: "#d4b18e" }
      ]
    };
  }, [assets, capex, workingCap]);

  // Safety Margin
  const capacityMult = Math.max(0, metrics.currentMonthlyCapacityRate / 100);
  const breakEvenOilTons = (metrics.breakEvenMonthlyKgOil || 5100) / 1000;
  const actualOilTons = breakEvenOilTons * capacityMult;
  const maxSens = Math.max(1, ...sim.sensitivities.map((s) => Math.max(Math.abs(s.neg), Math.abs(s.pos))));
  const committedPct = committed > 0 ? Math.round((equity / committed) * 100) : 100;

  return (
    <div className="capital-bento-root">
      <style>{`
        .capital-bento-root {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 316px;
          gap: 16px;
          align-items: start;
        }
        .capital-bento-main {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .capital-bento-kpis {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }
        .capital-bento-bottom {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }
        .capital-bento-sim {
          position: sticky;
          top: 76px;
        }
        @media (max-width: 1180px) {
          .capital-bento-root {
            grid-template-columns: 1fr;
          }
          .capital-bento-sim {
            position: static;
          }
        }
        @media (max-width: 900px) {
          .capital-bento-kpis {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .capital-bento-bottom {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* LEFT MAIN ANALYTICS COLUMN */}
      <div className="capital-bento-main">
        {/* 1. 4 Compact KPI Cards with Mini Sparklines */}
        <div className="capital-bento-kpis">
          <div className="kpi-card" style={{ padding: "14px 15px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <span className="kpi-label" style={{ margin: 0 }}>Vốn đầu tư máy móc</span>
              <MiniSparkline points={[4, 7, 5, 10, 8, 12]} color="#292524" />
            </div>
            <div className="kpi-value tabular-nums" style={{ fontSize: 21, margin: "6px 0 0", color: "var(--ink)" }}>
              {fmtTy(capex)}
            </div>
          </div>

          <div className="kpi-card" style={{ padding: "14px 15px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <span className="kpi-label" style={{ margin: 0 }}>Tổng vốn đã góp</span>
              <MiniSparkline points={[5, 8, 10, 11, 12, 12]} color="#a67c52" />
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0 0" }}>
              <span className="kpi-value tabular-nums" style={{ fontSize: 21, margin: 0, color: "var(--ink)" }}>
                {fmtTy(equity)}
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: "2px 6px",
                  borderRadius: 999,
                  background: "var(--banner-bg)",
                  color: "var(--brand-strong)"
                }}
              >
                {committedPct}%
              </span>
            </div>
          </div>

          <div className="kpi-card" style={{ padding: "14px 15px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <span className="kpi-label" style={{ margin: 0 }}>Lãi ròng 3 tháng</span>
              <MiniSparkline points={[4, 6, 5, 9, 8, 13]} color="#15803d" />
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "6px 0 0" }}>
              <span className="kpi-value tabular-nums" style={{ fontSize: 21, margin: 0, color: "#15803d" }}>
                {fmtTy(actualNet3M)}
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: "2px 6px",
                  borderRadius: 999,
                  background: "#dcfce7",
                  color: "#15803d"
                }}
              >
                +{actualNetMargin.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="kpi-card" style={{ padding: "14px 15px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
              <span className="kpi-label" style={{ margin: 0 }}>Hoàn vốn đầu tư</span>
              <MiniSparkline points={[3, 4, 6, 8, 11, 14]} color="#d4a359" />
            </div>
            <div className="kpi-value tabular-nums" style={{ fontSize: 21, margin: "6px 0 0", color: "var(--brand-strong)" }}>
              {actualPayback > 0 ? `${actualPayback.toFixed(2).replace(".", ",")} Tháng` : "—"}
            </div>
          </div>
        </div>

        {/* 2. Hero Combo Chart: Dòng tiền & Lãi hàng tháng (T0–T12) */}
        <div className="panel" style={{ padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>
                Dòng tiền &amp; Lãi hàng tháng (T0–T12)
              </h3>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                Từ <strong>{addMonthsLabel(startDate, 0)}</strong> đến <strong>{addMonthsLabel(startDate, 12)}</strong> • Hoàn vốn dự kiến:{" "}
                <strong style={{ color: "var(--brand-strong)" }}>
                  {actualPayback > 0 ? addMonthsLabel(startDate, Math.round(actualPayback)) : "—"}
                </strong>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 11.5, color: "var(--muted)", flexWrap: "wrap" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, padding: "3px 8px", color: "var(--ink)", fontWeight: 600 }}>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>Ngày khởi công:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  style={{ border: "none", background: "transparent", fontSize: 11.5, fontWeight: 600, color: "var(--ink)", padding: 0, outline: "none", cursor: "pointer" }}
                />
              </label>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 10, height: 6, borderRadius: 3, background: "#292524" }} />
                Thực tế (T0–T3)
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 10, height: 6, borderRadius: 3, background: "#d4a359" }} />
                Dự báo (T4–T12)
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 14, height: 2, background: "#7d5a37" }} />
                Dòng tiền tích lũy
              </span>
            </div>
          </div>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: "100%", minWidth: 600, height: "auto", display: "block" }}>
              {/* Shaded Zone: Actual (T0–T3) */}
              <rect
                x={padL}
                y={padT}
                width={stepX * 4}
                height={plotH}
                fill="rgba(41, 37, 36, 0.04)"
              />
              {/* Shaded Zone: Forecast (T4–T12) */}
              <rect
                x={padL + stepX * 4}
                y={padT}
                width={plotW - stepX * 4}
                height={plotH}
                fill="rgba(212, 163, 89, 0.07)"
              />

              {/* Zone Labels */}
              <text x={padL + stepX * 2} y={padT + 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#57534e">
                Thực tế (T0–T3)
              </text>
              <text x={padL + stepX * 8.5} y={padT + 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#92632b">
                Dự báo (T4–T12)
              </text>

              {/* Y Gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const val = chartMin + chartRange * ratio;
                const y = yOf(val);
                return (
                  <g key={idx}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#e7e5e4" strokeDasharray="3 3" strokeWidth={1} />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#78716c">
                      {fmtTyShort(val)}
                    </text>
                  </g>
                );
              })}

              {/* Break-even 0 đ baseline */}
              <line x1={padL} y1={zeroY} x2={svgW - padR} y2={zeroY} stroke="#a8a29e" strokeDasharray="4 3" strokeWidth={1.3} />
              <text x={svgW - padR - 4} y={zeroY + 13} textAnchor="end" fontSize="10" fill="#78716c">
                0 đ (Điểm hòa vốn)
              </text>

              {/* Monthly Bars */}
              {timeline.map((t, i) => {
                const barW = Math.min(28, stepX * 0.52);
                const cx = xOf(i);
                const barY = t.monthlyCash >= 0 ? yOf(t.monthlyCash) : zeroY;
                const barH = Math.max(2, Math.abs(yOf(t.monthlyCash) - zeroY));
                const isHov = hoveredMonth === i;
                return (
                  <g
                    key={t.label}
                    onMouseEnter={() => setHoveredMonth(i)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={cx - barW / 2}
                      y={barY}
                      width={barW}
                      height={barH}
                      rx={4}
                      fill={t.isActual ? (isHov ? "#18181b" : "#3f3f46") : isHov ? "#a67c52" : "#d4a359"}
                      opacity={isHov ? 1 : 0.9}
                    />
                    <text
                      x={cx}
                      y={svgH - 21}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={isHov ? "700" : "600"}
                      fill={isHov ? "#1c1917" : "#44403c"}
                    >
                      {t.label}
                    </text>
                    <text
                      x={cx}
                      y={svgH - 7}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#78716c"
                    >
                      {t.dateLabel}
                    </text>
                  </g>
                );
              })}

              {/* Cumulative Cashflow Line */}
              <path d={linePath} fill="none" stroke="#18181b" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />

              {/* Break-even point marker */}
              <circle cx={breakEvenX} cy={zeroY} r={4.5} fill="#ffffff" stroke="#18181b" strokeWidth={2.2} />
              <g transform={`translate(${Math.max(padL + 72, Math.min(svgW - 150, breakEvenX))}, ${Math.max(padT + 22, zeroY - 26)})`}>
                <rect x={-72} y={-12} width={144} height={20} rx={5} fill="#18181b" />
                <text x={0} y={2} textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#f5d0a9">
                  Hoàn vốn: {actualPayback.toFixed(1).replace(".", ",")} Th ({addMonthsLabel(startDate, Math.round(actualPayback))})
                </text>
              </g>

              {/* T12 Ending Callout */}
              {(() => {
                const last = timeline[timeline.length - 1];
                const lx = xOf(timeline.length - 1);
                const ly = yOf(last.cumulative);
                return (
                  <g>
                    <circle cx={lx} cy={ly} r={4.5} fill="#18181b" stroke="#f5d0a9" strokeWidth={2} />
                    <rect x={lx - 42} y={Math.max(2, ly - 26)} width={76} height={19} rx={5} fill="#18181b" />
                    <text x={lx - 4} y={Math.max(15, ly - 13)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                      {fmtTyShort(last.cumulative)}
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          {hoveredMonth !== null && (
            <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)", display: "flex", gap: 16, flexWrap: "wrap" }}>
              <span>
                Mốc <strong style={{ color: "var(--ink)" }}>{timeline[hoveredMonth].label}</strong> ({timeline[hoveredMonth].isActual ? "Thực tế" : "Dự báo"}):
              </span>
              <span>
                Lãi tháng: <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{fmtTy(timeline[hoveredMonth].monthlyCash)}</strong>
              </span>
              <span>
                Tích lũy: <strong className="tabular-nums" style={{ color: "var(--brand-strong)" }}>{fmtTy(timeline[hoveredMonth].cumulative)}</strong>
              </span>
            </div>
          )}
        </div>

        {/* 3. Bottom 3-Card Bento Row */}
        <div className="capital-bento-bottom">
          {/* Card 1: Độ nhạy Lợi nhuận (±15%) */}
          <div className="panel" style={{ padding: "15px 16px" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}>
              Độ nhạy Lợi nhuận (±15%)
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sim.sensitivities.map((row) => {
                const negW = Math.min(100, (Math.abs(row.neg) / maxSens) * 100);
                const posW = Math.min(100, (Math.abs(row.pos) / maxSens) * 100);
                return (
                  <div key={row.label} style={{ display: "grid", gridTemplateColumns: "92px 1fr", alignItems: "center", gap: 8, fontSize: 11.5 }}>
                    <span style={{ color: "var(--muted)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {row.label}
                    </span>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", alignItems: "center", gap: 4 }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4 }}>
                        <span className="tabular-nums" style={{ fontSize: 10.5, color: "#dc2626", fontWeight: 600 }}>
                          {fmtTyShort(row.neg)}
                        </span>
                        <div style={{ width: `${Math.max(12, negW * 0.55)}%`, height: 10, borderRadius: "3px 0 0 3px", background: "#ef4444", opacity: 0.85 }} />
                      </div>
                      <div style={{ height: 14, background: "#cbd5e1" }} />
                      <div style={{ display: "flex", justifyContent: "flex-start", alignItems: "center", gap: 4 }}>
                        <div style={{ width: `${Math.max(12, posW * 0.55)}%`, height: 10, borderRadius: "0 3px 3px 0", background: "#a67c52" }} />
                        <span className="tabular-nums" style={{ fontSize: 10.5, color: "var(--brand-strong)", fontWeight: 600 }}>
                          {fmtTyShort(row.pos)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 2: Biên an toàn & Công suất */}
          <div className="panel" style={{ padding: "15px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <div>
                <h4 style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}>
                  Biên an toàn &amp; Công suất
                </h4>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>Mức ép tối thiểu để hòa vốn</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <span
                  className="tabular-nums"
                  style={{
                    display: "inline-block",
                    padding: "3px 9px",
                    borderRadius: 999,
                    background: "var(--brand)",
                    color: "#ffffff",
                    fontSize: 12.5,
                    fontWeight: 800
                  }}
                >
                  {capacityMult.toFixed(1)}x
                </span>
                <div className="tabular-nums" style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 2 }}>
                  ({metrics.currentMonthlyCapacityRate.toFixed(1)}%)
                </div>
              </div>
            </div>

            <div style={{ margin: "14px 0 10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 5 }}>
                <span style={{ color: "var(--muted)" }}>Hòa vốn: {breakEvenOilTons.toFixed(1).replace(".", ",")} Tấn</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>
                  Thực tế: {actualOilTons.toFixed(1).replace(".", ",")} Tấn/tháng
                </strong>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: "#e7e5e4", overflow: "hidden", position: "relative" }}>
                <div
                  style={{
                    width: `${Math.min(100, Math.max(15, (actualOilTons / Math.max(1, actualOilTons * 1.05)) * 100))}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #d4b18e 0%, #7d5a37 100%)"
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
              Trạm biến áp: <strong style={{ color: "var(--ink)" }}>160 kVA</strong> (~100 kW • trần 3 ca ~500 Tấn/tháng)
            </div>
          </div>

          {/* Card 3: Phân bổ Vốn đầu tư */}
          <div className="panel" style={{ padding: "15px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <h4 style={{ margin: "0 0 10px", fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}>
              Phân bổ Vốn đầu tư ({fmtTy(allocation.total, 2).replace(" đ", "")})
            </h4>

            {/* Stacked Segmented Bar */}
            <div style={{ display: "flex", gap: 3, height: 26, borderRadius: 6, overflow: "hidden", marginBottom: 12 }}>
              {allocation.items.map((item) => (
                <div
                  key={item.label}
                  title={`${item.label}: ${fmtTy(item.value)} (${item.pct}%)`}
                  style={{
                    width: `${Math.max(8, item.pct)}%`,
                    background: item.color,
                    height: "100%"
                  }}
                />
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 11.5 }}>
              {allocation.items.map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--muted)" }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.color, flexShrink: 0 }} />
                    {item.label} ({item.pct}%)
                  </span>
                  <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{fmtTy(item.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT STICKY SIDEBAR: MÔ PHỎNG KỊCH BẢN (LIVE) */}
      <aside className="panel capital-bento-sim" style={{ padding: "16px 16px 18px", borderTop: "3px solid var(--brand)" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>
          Mô phỏng Kịch bản (Live)
        </h3>

        {/* 2 Preset Pills */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, marginBottom: 8 }}>
          {(
            [
              { id: "actual", label: "Thực tế" },
              { id: "custom", label: "Tùy chỉnh" }
            ] as const
          ).map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                style={{
                  padding: "6px 8px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  border: active ? "1px solid var(--brand)" : "1px solid var(--line)",
                  background: active ? "var(--brand)" : "var(--surface-2)",
                  color: active ? "#ffffff" : "var(--muted)",
                  cursor: "pointer"
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 11, color: isActualLocked ? "var(--brand-strong)" : "var(--muted)", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>
            {isActualLocked
              ? syncingActual
                ? "Đang đồng bộ số liệu thực tế..."
                : `Chỉ xem (khóa theo dữ liệu thật${lastSyncedAt ? ` • ${lastSyncedAt}` : ""})`
              : "Đang mở khóa — kéo thanh để mô phỏng"}
          </span>
        </div>

        {/* Interactive Sliders (2x Range + 5 Finished Products) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 11, marginBottom: 16, opacity: isActualLocked ? 0.78 : 1 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
              <span style={{ color: "var(--muted)", fontWeight: 600 }}>Sản lượng ép (TBA 160kVA)</span>
              <strong className="tabular-nums" style={{ color: "var(--ink)" }}>
                {monthlyCopraTons} Tấn ({(monthlyCopraTons / 165).toFixed(1).replace(".", ",")} ca)
              </strong>
            </div>
            <input
              type="range"
              disabled={isActualLocked}
              min={10}
              max={550}
              step={10}
              value={monthlyCopraTons}
              onChange={(e) => setMonthlyCopraTons(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#a67c52", cursor: isActualLocked ? "not-allowed" : "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
              <span style={{ color: "var(--muted)", fontWeight: 600 }}>Tỷ lệ thu hồi dầu</span>
              <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{oilYieldPct.toFixed(1).replace(".", ",")}%</strong>
            </div>
            <input
              type="range"
              disabled={isActualLocked}
              min={10}
              max={36}
              step={0.2}
              value={oilYieldPct}
              onChange={(e) => setOilYieldPct(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#a67c52", cursor: isActualLocked ? "not-allowed" : "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
              <span style={{ color: "var(--muted)", fontWeight: 600 }}>Giá cơm dừa &amp; ĐN</span>
              <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{copraAllInCost.toLocaleString("vi-VN")} đ/kg</strong>
            </div>
            <input
              type="range"
              disabled={isActualLocked}
              min={1000}
              max={14000}
              step={100}
              value={copraAllInCost}
              onChange={(e) => setCopraAllInCost(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#a67c52", cursor: isActualLocked ? "not-allowed" : "pointer" }}
            />
          </div>

          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--brand)", borderTop: "1px dashed var(--line)", paddingTop: 7, marginTop: 2 }}>
            Giá bán 5 loại thành phẩm
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 10px" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 1 }}>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>Dầu thô</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{Math.round(crudeOilPrice / 1000)}k</strong>
              </div>
              <input
                type="range"
                disabled={isActualLocked}
                min={10000}
                max={150000}
                step={500}
                value={crudeOilPrice}
                onChange={(e) => setCrudeOilPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#d97706", cursor: isActualLocked ? "not-allowed" : "pointer" }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 1 }}>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>Dầu lọc</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{Math.round(filteredOilPrice / 1000)}k</strong>
              </div>
              <input
                type="range"
                disabled={isActualLocked}
                min={12000}
                max={150000}
                step={500}
                value={filteredOilPrice}
                onChange={(e) => setFilteredOilPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#059669", cursor: isActualLocked ? "not-allowed" : "pointer" }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 1 }}>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>Cám nâu</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{(brownBranPrice / 1000).toFixed(1).replace(".", ",")}k</strong>
              </div>
              <input
                type="range"
                disabled={isActualLocked}
                min={0}
                max={20000}
                step={100}
                value={brownBranPrice}
                onChange={(e) => setBrownBranPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#78350f", cursor: isActualLocked ? "not-allowed" : "pointer" }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 1 }}>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>Cám trắng</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{(whiteBranPrice / 1000).toFixed(1).replace(".", ",")}k</strong>
              </div>
              <input
                type="range"
                disabled={isActualLocked}
                min={0}
                max={20000}
                step={100}
                value={whiteBranPrice}
                onChange={(e) => setWhiteBranPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#38bdf8", cursor: isActualLocked ? "not-allowed" : "pointer" }}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 1 }}>
                <span style={{ color: "var(--muted)", fontWeight: 600 }}>Cám nguyên (41,9% cám)</span>
                <strong className="tabular-nums" style={{ color: "var(--ink)" }}>{wholeBranPrice.toLocaleString("vi-VN")} đ/kg</strong>
              </div>
              <input
                type="range"
                disabled={isActualLocked}
                min={0}
                max={20000}
                step={100}
                value={wholeBranPrice}
                onChange={(e) => setWholeBranPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#f59e0b", cursor: isActualLocked ? "not-allowed" : "pointer" }}
              />
            </div>
          </div>
        </div>

        {/* Dark Obsidian Live Results Box */}
        <div
          style={{
            background: "linear-gradient(155deg, #18181b 0%, #26201c 100%)",
            color: "#ffffff",
            borderRadius: 12,
            padding: "16px 16px 14px",
            border: "1px solid rgba(212, 177, 142, 0.3)"
          }}
        >
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#d4b18e", marginBottom: 10 }}>
            KẾT QUẢ DỰ KIẾN (LIVE)
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, color: "#a8a29e" }}>Lãi dự kiến / Năm</div>
            <div className="tabular-nums" style={{ fontSize: 25, fontWeight: 800, color: sim.yearlyNet >= 0 ? "#f5d0a9" : "#f87171", lineHeight: 1.2 }}>
              {sim.yearlyNet >= 0 ? "+" : ""}
              {fmtTy(sim.yearlyNet)}
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11.5, color: "#a8a29e" }}>Lãi / Tháng</div>
            <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700, color: sim.monthlyNet >= 0 ? "#4ade80" : "#f87171", lineHeight: 1.2 }}>
              {sim.monthlyNet >= 0 ? "+" : ""}
              {fmtTy(sim.monthlyNet)}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 6,
              paddingTop: 10,
              paddingBottom: 12,
              borderTop: "1px solid rgba(255,255,255,0.1)"
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, color: "#a8a29e" }}>ROI / Năm</div>
              <div className="tabular-nums" style={{ fontSize: 13.5, fontWeight: 700, color: "#ffffff", marginTop: 2 }}>
                {sim.roiPct >= 0 ? `${sim.roiPct.toFixed(0)}%` : "Âm"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "#a8a29e" }}>Biên lãi</div>
              <div className="tabular-nums" style={{ fontSize: 13.5, fontWeight: 700, color: "#ffffff", marginTop: 2 }}>
                {sim.marginPct.toFixed(1).replace(".", ",")}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "#a8a29e" }}>Hoàn vốn</div>
              <div className="tabular-nums" style={{ fontSize: 13.5, fontWeight: 700, color: "#f5d0a9", marginTop: 2 }}>
                {sim.paybackMonths > 0 ? `${sim.paybackMonths.toFixed(2).replace(".", ",")} Th` : "—"}
              </div>
            </div>
          </div>

          <div
            style={{
              textAlign: "center",
              padding: "7px 10px",
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 700,
              background: sim.paybackMonths > 0 && sim.paybackMonths <= 12 ? "rgba(212, 177, 142, 0.2)" : "rgba(239, 68, 68, 0.2)",
              color: sim.paybackMonths > 0 && sim.paybackMonths <= 12 ? "#f5d0a9" : "#fca5a5",
              border: "1px solid rgba(212, 177, 142, 0.35)"
            }}
          >
            {sim.paybackMonths > 0 && sim.paybackMonths <= 12
              ? `An toàn • Hoàn vốn ${sim.paybackMonths.toFixed(2).replace(".", ",")} Tháng`
              : sim.paybackMonths > 12
                ? `Cần tối ưu • Hoàn vốn ${sim.paybackMonths.toFixed(1).replace(".", ",")} Tháng`
                : "Cảnh báo • Dòng tiền âm"}
          </div>
        </div>
      </aside>
    </div>
  );
}
