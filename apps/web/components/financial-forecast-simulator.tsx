import React from "react";
import { AppIcon } from "./icons";

interface FinancialForecastSimulatorProps {
  revAdjPct: number;
  setRevAdjPct: (val: number) => void;
  opexAdjPct: number;
  setOpexAdjPct: (val: number) => void;
  baseRevenue3M: number;
  baseOpex3M: number;
  capex: number;
  equity: number;
  monthlyDepr: number;
}

export function FinancialForecastSimulator({
  revAdjPct,
  setRevAdjPct,
  opexAdjPct,
  setOpexAdjPct,
  baseRevenue3M,
  baseOpex3M,
  capex,
  equity,
  monthlyDepr
}: FinancialForecastSimulatorProps) {
  const revM = baseRevenue3M / 3;
  const opexM = baseOpex3M / 3;
  const actualEbitdaM = revM - opexM;

  const forecastRevM = revM * (1 + revAdjPct / 100);
  const forecastOpexM = opexM * (1 + opexAdjPct / 100);
  const forecastEbitdaM = forecastRevM - forecastOpexM;
  const forecastEbitdaMargin = forecastRevM > 0 ? (forecastEbitdaM / forecastRevM) * 100 : 0;

  // 12-month aggregated (3M actuals + 9M forecast)
  const totalEbitda12M = actualEbitdaM * 3 + forecastEbitdaM * 9;
  const endingCumCf12MCapex = totalEbitda12M - capex;
  const endingCumCf12MEquity = totalEbitda12M - equity;

  // Payback for Equity 3.5B
  // 3M actual EBITDA = actualEbitdaM * 3 = 2,686,272,590
  const actual3MEbitda = actualEbitdaM * 3;
  const remainingEquity = equity - actual3MEbitda; // ~813.7M
  let paybackEquityMonths: number | null = null;
  if (remainingEquity <= 0) {
    paybackEquityMonths = (equity / actualEbitdaM);
  } else if (forecastEbitdaM > 0) {
    paybackEquityMonths = 3 + (remainingEquity / forecastEbitdaM);
  }

  // Active preset determination
  const isConservative = revAdjPct === -15 && opexAdjPct === 25;
  const isBase = revAdjPct === 0 && opexAdjPct === 0;
  const isOptimistic = revAdjPct === 15 && opexAdjPct === -5;

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "10px",
        padding: "16px 18px",
        display: "flex",
        flexDirection: "column",
        gap: 14
      }}
    >
      {/* Header & Presets */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: 8 }}>
            <AppIcon name="Sliders" size={17} style={{ color: "#475569" }} />
            Thử tính kịch bản: Nếu giá dừa hoặc giá dầu thay đổi?
          </div>
          <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: 2 }}>
            Kéo thanh trượt để xem tiền lời và thời gian gỡ vốn thay đổi thế nào trong 9 tháng tới (T4–T12)
          </div>
        </div>

        {/* 3 Quick Preset Buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              setRevAdjPct(-15);
              setOpexAdjPct(25);
            }}
            style={{
              padding: "5px 12px",
              fontSize: "12px",
              fontWeight: isConservative ? 600 : 500,
              background: isConservative ? "#0F172A" : "#f8fafc",
              color: isConservative ? "#ffffff" : "#475569",
              border: isConservative ? "1px solid #0F172A" : "1px solid #e2e8f0",
              borderRadius: "6px",
              cursor: "pointer",
              transition: "all 0.15s",
              display: "inline-flex",
              alignItems: "center",
              gap: 6
            }}
          >
            <AppIcon name="ShieldAlert" size={13} style={{ color: isConservative ? "#ffffff" : "#64748b" }} />
            Giá xấu (Dầu giảm 15%, Dừa tăng 25%)
          </button>
          <button
            type="button"
            onClick={() => {
              setRevAdjPct(0);
              setOpexAdjPct(0);
            }}
            style={{
              padding: "5px 12px",
              fontSize: "12px",
              fontWeight: isBase ? 600 : 500,
              background: isBase ? "#0F172A" : "#f8fafc",
              color: isBase ? "#ffffff" : "#475569",
              border: isBase ? "1px solid #0F172A" : "1px solid #e2e8f0",
              borderRadius: "6px",
              cursor: "pointer",
              transition: "all 0.15s",
              display: "inline-flex",
              alignItems: "center",
              gap: 6
            }}
          >
            <AppIcon name="Scale" size={13} style={{ color: isBase ? "#ffffff" : "#64748b" }} />
            Như hiện tại
          </button>
          <button
            type="button"
            onClick={() => {
              setRevAdjPct(15);
              setOpexAdjPct(-5);
            }}
            style={{
              padding: "5px 12px",
              fontSize: "12px",
              fontWeight: isOptimistic ? 600 : 500,
              background: isOptimistic ? "#0F172A" : "#f8fafc",
              color: isOptimistic ? "#ffffff" : "#475569",
              border: isOptimistic ? "1px solid #0F172A" : "1px solid #e2e8f0",
              borderRadius: "6px",
              cursor: "pointer",
              transition: "all 0.15s",
              display: "inline-flex",
              alignItems: "center",
              gap: 6
            }}
          >
            <AppIcon name="TrendingUp" size={13} style={{ color: isOptimistic ? "#ffffff" : "#64748b" }} />
            Giá tốt (Dầu tăng 15%, Dừa giảm 5%)
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Slider 1: Revenue / Selling Price */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "12px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
              Nếu giá bán dầu tăng / giảm
            </span>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 800,
                color: revAdjPct > 0 ? "#15936b" : revAdjPct < 0 ? "#dc2626" : "#0f172a"
              }}
            >
              {revAdjPct > 0 ? `+${revAdjPct}%` : `${revAdjPct}%`}
            </span>
          </div>
          <input
            type="range"
            min="-25"
            max="25"
            step="5"
            value={revAdjPct}
            onChange={(e) => setRevAdjPct(Number(e.target.value))}
            style={{ width: "100%", accentColor: "#0F172A", cursor: "pointer" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10.5px", color: "var(--muted)", marginTop: 4 }}>
            <span>-25% (Hạ giá/Ế ẩm)</span>
            <span>Doanh thu: {(forecastRevM / 1000000).toFixed(1)} Tr/tháng</span>
            <span>+25% (Được giá)</span>
          </div>
        </div>

        {/* Slider 2: OpEx / Raw Material Cost */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "12px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
              Nếu giá dừa &amp; tiền điện tăng / giảm
            </span>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 800,
                color: opexAdjPct > 0 ? "#dc2626" : opexAdjPct < 0 ? "#15936b" : "#0f172a"
              }}
            >
              {opexAdjPct > 0 ? `+${opexAdjPct}%` : `${opexAdjPct}%`}
            </span>
          </div>
          <input
            type="range"
            min="-15"
            max="35"
            step="5"
            value={opexAdjPct}
            onChange={(e) => setOpexAdjPct(Number(e.target.value))}
            style={{ width: "100%", accentColor: "#0F172A", cursor: "pointer" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10.5px", color: "var(--muted)", marginTop: 4 }}>
            <span>-15% (Dừa rẻ)</span>
            <span>Chi phí: {(forecastOpexM / 1000000).toFixed(1)} Tr/tháng</span>
            <span>+35% (Mất mùa dừa)</span>
          </div>
        </div>
      </div>

      {/* Live Impact Results Strip (shadcn-style 5-column horizontal bar) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "8px",
          overflow: "hidden"
        }}
      >
        <div style={{ padding: "12px 14px" }}>
          <div style={{ fontSize: "11px", color: "var(--muted)" }}>Tiền lời dự kiến / tháng</div>
          <div style={{ fontSize: "16px", fontWeight: 800, color: forecastEbitdaM >= 0 ? "var(--ink)" : "#dc2626", marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
            {(forecastEbitdaM / 1000000).toFixed(1).replace(".", ",")} Tr
          </div>
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: 2 }}>
            Tỷ lệ lời: <strong>{forecastEbitdaMargin.toFixed(1).replace(".", ",")}%</strong>
          </div>
        </div>

        <div style={{ padding: "12px 14px", borderLeft: "1px solid var(--line)" }}>
          <div style={{ fontSize: "11px", color: "var(--muted)" }}>Tổng tiền lời 1 năm (12T)</div>
          <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--ink)", marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
            {(totalEbitda12M / 1000000000).toFixed(2).replace(".", ",")} Tỷ
          </div>
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: 2 }}>
            3T thực tế + 9T dự tính
          </div>
        </div>

        <div style={{ padding: "12px 14px", borderLeft: "1px solid var(--line)" }}>
          <div style={{ fontSize: "11px", color: "var(--muted)" }}>Tiền dư sau 1 năm (đã trừ vốn đầu tư)</div>
          <div style={{ fontSize: "16px", fontWeight: 800, color: endingCumCf12MCapex >= 0 ? "#15803d" : "#dc2626", marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
            {endingCumCf12MCapex >= 0 ? `+${(endingCumCf12MCapex / 1000000000).toFixed(2).replace(".", ",")}` : (endingCumCf12MCapex / 1000000000).toFixed(2).replace(".", ",")} Tỷ
          </div>
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: 2 }}>
            Tiền mặt dư ròng
          </div>
        </div>

        <div style={{ padding: "12px 14px", borderLeft: "1px solid var(--line)" }}>
          <div style={{ fontSize: "11px", color: "var(--muted)" }}>Thời gian gỡ đủ vốn (gồm vốn xoay vòng)</div>
          <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--ink)", marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
            {paybackEquityMonths !== null ? `${paybackEquityMonths.toFixed(2).replace(".", ",")} Tháng` : "Chưa gỡ được"}
          </div>
          <div style={{ fontSize: "11px", color: "var(--muted)", marginTop: 2 }}>
            {paybackEquityMonths && paybackEquityMonths <= 4 ? "Gỡ đủ trong Tháng 4" : `Dự kiến Tháng ${paybackEquityMonths ? Math.ceil(paybackEquityMonths) : "--"}`}
          </div>
        </div>

        <div style={{ padding: "12px 14px", borderLeft: "1px solid var(--line)" }}>
          <div style={{ fontSize: "11px", color: "var(--muted)" }}>Đánh giá Khả thi</div>
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              color: forecastEbitdaM <= 0 || isConservative ? "#dc2626" : "#15803d",
              marginTop: 4,
              display: "flex",
              alignItems: "center",
              gap: 5
            }}
          >
            {forecastEbitdaM <= 0 || isConservative ? (
              <>
                <AppIcon name="AlertTriangle" size={13} style={{ color: "#dc2626" }} />
                <span>Cảnh báo — Giữ giá dừa</span>
              </>
            ) : paybackEquityMonths !== null && paybackEquityMonths <= 4 ? (
              <>
                <AppIcon name="CheckCircle2" size={13} style={{ color: "#15803d" }} />
                <span>An toàn — Gỡ vốn trước T4</span>
              </>
            ) : (
              <>
                <AppIcon name="TrendingUp" size={13} style={{ color: "#15803d" }} />
                <span>Khả thi — Gỡ vốn T{paybackEquityMonths ? Math.ceil(paybackEquityMonths) : "--"}</span>
              </>
            )}
          </div>
          <div style={{ fontSize: "10.5px", color: "var(--muted)", marginTop: 2, lineHeight: 1.3 }}>
            {forecastEbitdaM <= 0 || isConservative
              ? `Tỷ lệ lời còn ${forecastEbitdaMargin.toFixed(1).replace(".", ",")}%`
              : isBase
              ? "Dòng tiền đều, thu hồi đủ vốn"
              : "Tiền dư tốt, đủ lực mở rộng"}
          </div>
        </div>
      </div>
    </div>
  );
}
