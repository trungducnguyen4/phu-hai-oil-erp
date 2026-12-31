import React, { useState } from "react";

interface RoiCalculatorCardProps {
  totalCapexInvested: number;
  monthlyDepreciationTotal: number;
}

function formatCompactVnd(vnd: number): string {
  const abs = Math.abs(vnd);
  const sign = vnd < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace(".", ",")} Tỷ đ`;
  }
  return `${sign}${(abs / 1_000_000).toFixed(1).replace(".", ",")} Tr đ`;
}

export function RoiCalculatorCard({
  totalCapexInvested,
  monthlyDepreciationTotal
}: RoiCalculatorCardProps) {
  const capex = totalCapexInvested > 0 ? totalCapexInvested : 2_450_000_000;
  const depr = monthlyDepreciationTotal > 0 ? monthlyDepreciationTotal : 34_416_667;

  // 4 core sliders for Coconut Oil Mill ROI
  const [monthlyCopraTons, setMonthlyCopraTons] = useState(240); // Tấn cơm dừa / tháng
  const [oilYieldPct, setOilYieldPct] = useState(21.4); // % thu hồi dầu thô
  const [oilSellPrice, setOilSellPrice] = useState(32000); // đ / kg dầu
  const [copraAllInCost, setCopraAllInCost] = useState(4600); // đ / kg cơm dừa (NL + điện + nhân công)

  // Derived economics
  const monthlyCopraKg = monthlyCopraTons * 1000;
  const monthlyOilKg = monthlyCopraKg * (oilYieldPct / 100);
  const monthlyMealKg = monthlyCopraKg * 0.72; // ~72% cám dừa thu hồi
  const monthlyOilRevenue = monthlyOilKg * oilSellPrice;
  const monthlyMealRevenue = monthlyMealKg * 1200; // cám dừa ~1.200 đ/kg
  const monthlyTotalRevenue = monthlyOilRevenue + monthlyMealRevenue;

  const monthlyVariableCost = monthlyCopraKg * copraAllInCost;
  const monthlyNetProfit = monthlyTotalRevenue - monthlyVariableCost - depr;
  const yearlyNetProfit = monthlyNetProfit * 12;

  const annualRoiPct = capex > 0 ? (yearlyNetProfit / capex) * 100 : 0;
  const paybackMonths = monthlyNetProfit > 0 ? capex / monthlyNetProfit : 0;
  const netMarginPct = monthlyTotalRevenue > 0 ? (monthlyNetProfit / monthlyTotalRevenue) * 100 : 0;

  const applyPreset = (preset: "conservative" | "actual" | "scale") => {
    if (preset === "conservative") {
      setMonthlyCopraTons(150);
      setOilYieldPct(19.5);
      setOilSellPrice(28500);
      setCopraAllInCost(5000);
    } else if (preset === "actual") {
      setMonthlyCopraTons(240);
      setOilYieldPct(21.4);
      setOilSellPrice(32000);
      setCopraAllInCost(4600);
    } else {
      setMonthlyCopraTons(340);
      setOilYieldPct(22.5);
      setOilSellPrice(35000);
      setCopraAllInCost(4400);
    }
  };

  return (
    <section
      style={{
        background: "linear-gradient(135deg, #18181b 0%, #241f1c 100%)",
        color: "#f8fafc",
        borderRadius: 14,
        padding: "22px 24px",
        border: "1px solid rgba(212, 177, 142, 0.28)",
        boxShadow: "0 10px 28px rgba(0, 0, 0, 0.14)"
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
          paddingBottom: 14,
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#d4b18e" }}>
            Máy tính ROI Đầu tư Xưởng Ép Dầu
          </div>
          <h3 style={{ margin: "3px 0 0", fontSize: 17, fontWeight: 700, color: "#ffffff" }}>
            Mô phỏng Hiệu quả Sinh lời &amp; Thời gian Hoàn vốn (ROI Calculator)
          </h3>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => applyPreset("conservative")}
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              fontWeight: 600,
              background: "rgba(255,255,255,0.08)",
              color: "#e2e8f0",
              border: "1px solid rgba(255,255,255,0.14)",
              cursor: "pointer"
            }}
          >
            Thận trọng
          </button>
          <button
            type="button"
            onClick={() => applyPreset("actual")}
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              fontWeight: 700,
              background: "rgba(212, 177, 142, 0.2)",
              color: "#f5d0a9",
              border: "1px solid rgba(212, 177, 142, 0.45)",
              cursor: "pointer"
            }}
          >
            Thực tế xưởng
          </button>
          <button
            type="button"
            onClick={() => applyPreset("scale")}
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              fontSize: 11.5,
              fontWeight: 600,
              background: "rgba(255,255,255,0.08)",
              color: "#e2e8f0",
              border: "1px solid rgba(255,255,255,0.14)",
              cursor: "pointer"
            }}
          >
            Mở rộng công suất
          </button>
        </div>
      </div>

      {/* 2-Column Interactive Layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: 28,
          alignItems: "center"
        }}
      >
        {/* Left: 4 Interactive Sliders */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
              <span style={{ color: "#cbd5e1" }}>Sản lượng cơm dừa ép / tháng</span>
              <strong className="tabular-nums" style={{ color: "#f5d0a9" }}>{monthlyCopraTons} Tấn</strong>
            </div>
            <input
              type="range"
              min={30}
              max={400}
              step={10}
              value={monthlyCopraTons}
              onChange={(e) => setMonthlyCopraTons(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#d4b18e", cursor: "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
              <span style={{ color: "#cbd5e1" }}>Tỷ lệ thu hồi dầu thô</span>
              <strong className="tabular-nums" style={{ color: "#f5d0a9" }}>{oilYieldPct.toFixed(1).replace(".", ",")}% (~{Math.round(monthlyOilKg / 1000)} Tấn dầu)</strong>
            </div>
            <input
              type="range"
              min={17}
              max={26}
              step={0.2}
              value={oilYieldPct}
              onChange={(e) => setOilYieldPct(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#d4b18e", cursor: "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
              <span style={{ color: "#cbd5e1" }}>Giá bán dầu dừa bình quân</span>
              <strong className="tabular-nums" style={{ color: "#f5d0a9" }}>{oilSellPrice.toLocaleString("vi-VN")} đ/kg</strong>
            </div>
            <input
              type="range"
              min={22000}
              max={50000}
              step={500}
              value={oilSellPrice}
              onChange={(e) => setOilSellPrice(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#d4b18e", cursor: "pointer" }}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
              <span style={{ color: "#cbd5e1" }}>Giá cơm dừa + Điện/Nhân công (tất cả)</span>
              <strong className="tabular-nums" style={{ color: "#f5d0a9" }}>{copraAllInCost.toLocaleString("vi-VN")} đ/kg dừa</strong>
            </div>
            <input
              type="range"
              min={3000}
              max={8000}
              step={100}
              value={copraAllInCost}
              onChange={(e) => setCopraAllInCost(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#d4b18e", cursor: "pointer" }}
            />
          </div>
        </div>

        {/* Right: Big Headline ROI Outputs */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(255, 255, 255, 0.09)",
            borderRadius: 12,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 16
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>Lãi ròng dự kiến / Tháng (sau khấu hao)</div>
            <div
              className="tabular-nums"
              style={{
                fontSize: 32,
                fontWeight: 800,
                lineHeight: 1.15,
                color: monthlyNetProfit >= 0 ? "#4ade80" : "#f87171"
              }}
            >
              {monthlyNetProfit >= 0 ? "+" : ""}
              {formatCompactVnd(monthlyNetProfit)}
              <span style={{ fontSize: 13.5, fontWeight: 500, color: "#94a3b8", marginLeft: 6 }}>/tháng</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>Lãi ròng dự kiến / Năm (12 tháng)</div>
            <div
              className="tabular-nums"
              style={{
                fontSize: 28,
                fontWeight: 800,
                lineHeight: 1.15,
                color: yearlyNetProfit >= 0 ? "#f5d0a9" : "#f87171"
              }}
            >
              {yearlyNetProfit >= 0 ? "+" : ""}
              {formatCompactVnd(yearlyNetProfit)}
              <span style={{ fontSize: 13.5, fontWeight: 500, color: "#94a3b8", marginLeft: 6 }}>/năm</span>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 10,
              paddingTop: 14,
              borderTop: "1px solid rgba(255, 255, 255, 0.1)"
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>ROI / Năm</div>
              <div className="tabular-nums" style={{ fontSize: 16, fontWeight: 700, color: "#ffffff", marginTop: 2 }}>
                {annualRoiPct >= 0 ? `${annualRoiPct.toFixed(0)}%` : "Âm"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Hoàn vốn CAPEX</div>
              <div className="tabular-nums" style={{ fontSize: 16, fontWeight: 700, color: "#f5d0a9", marginTop: 2 }}>
                {paybackMonths > 0 ? `~${paybackMonths.toFixed(1).replace(".", ",")} Tháng` : "Chưa hòa"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Biên lãi ròng</div>
              <div className="tabular-nums" style={{ fontSize: 16, fontWeight: 700, color: netMarginPct >= 0 ? "#4ade80" : "#f87171", marginTop: 2 }}>
                {netMarginPct.toFixed(1).replace(".", ",")}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
