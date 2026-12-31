import React, { useEffect, useState } from "react";
import { AppShell } from "../components/app-shell";
import { AppIcon } from "../components/icons";
import { HelpTooltip } from "../components/help-tooltip";
import { CapitalOverviewBento } from "../components/capital-overview-bento";
import { API_BASE_URL, fetchApi } from "../lib/api";
import type {
  CapitalAsset,
  Shareholder,
  CapitalContribution,
  BusinessFeasibilityMetrics
} from "@domain/types";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0
});

export default function CapitalInvestmentScreen() {
  const [activeTab, setActiveTab] = useState<"feasibility" | "assets" | "shareholders" | "contributions">("feasibility");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<BusinessFeasibilityMetrics | null>(null);
  const [assets, setAssets] = useState<CapitalAsset[]>([]);
  const [shareholders, setShareholders] = useState<Shareholder[]>([]);
  const [contributions, setContributions] = useState<CapitalContribution[]>([]);

  // Filter asset category
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<string>("ALL");

  // What-If Scenario State for Tab 1
  const [revAdjPct, setRevAdjPct] = useState<number>(0);
  const [opexAdjPct, setOpexAdjPct] = useState<number>(0);
  const [showDetailedTables, setShowDetailedTables] = useState<boolean>(true);

  // Modal State
  const [showAssetModal, setShowAssetModal] = useState(false);
  // In-line Edit State for Assets
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null);
  const [inlineEditData, setInlineEditData] = useState<{
    assetName: string;
    category: string;
    acquisitionDate: string;
    originalCost: number;
    usefulLifeMonths: number;
    supplierOrBrand: string;
  }>({
    assetName: "",
    category: "MACHINERY",
    acquisitionDate: "",
    originalCost: 0,
    usefulLifeMonths: 60,
    supplierOrBrand: ""
  });
  const [showContributionModal, setShowContributionModal] = useState(false);

  // New Asset Form
  const [newAsset, setNewAsset] = useState({
    assetCode: "",
    assetName: "",
    category: "MACHINERY",
    acquisitionDate: new Date().toISOString().slice(0, 10),
    originalCost: "",
    residualValue: "0",
    usefulLifeMonths: "60",
    supplierOrBrand: "",
    notes: ""
  });

  // New Contribution Form
  const [newContribution, setNewContribution] = useState({
    contributionNo: `GV-${new Date().toISOString().slice(0, 7).replace("-", "")}-001`,
    contributionDate: new Date().toISOString().slice(0, 10),
    shareholderId: "Nguyễn Văn Đạt (Quản đốc)",
    amount: "",
    capitalType: "WORKING_CAPITAL",
    paymentMethod: "BANK",
    purpose: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchApi<any>("/capital/feasibility-summary");
      if (res && res.feasibility) {
        setMetrics(res.feasibility);
        setAssets(res.assets || []);
        setShareholders(res.shareholders || []);
        setContributions(res.contributions || []);
      }
    } catch (err) {
      console.error("Failed to load capital investment data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartInlineEdit = (a: CapitalAsset) => {
    setInlineEditingId(a.id);
    setInlineEditData({
      assetName: a.assetName,
      category: a.category,
      acquisitionDate: a.acquisitionDate,
      originalCost: a.originalCost,
      usefulLifeMonths: a.usefulLifeMonths,
      supplierOrBrand: a.supplierOrBrand || ""
    });
  };

  const handleCancelInlineEdit = () => {
    setInlineEditingId(null);
  };

  const handleSaveInlineEdit = async (id: string) => {
    try {
      await fetch(`${API_BASE_URL}/capital/assets/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetName: inlineEditData.assetName,
          category: inlineEditData.category,
          acquisitionDate: inlineEditData.acquisitionDate,
          originalCost: Number(inlineEditData.originalCost),
          usefulLifeMonths: Number(inlineEditData.usefulLifeMonths),
          supplierOrBrand: inlineEditData.supplierOrBrand
        })
      });
      setInlineEditingId(null);
      await loadData();
    } catch (err) {
      console.error("Failed to save inline asset edit:", err);
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE_URL}/capital/assets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAsset,
          originalCost: Number(newAsset.originalCost),
          residualValue: Number(newAsset.residualValue || 0),
          usefulLifeMonths: Number(newAsset.usefulLifeMonths)
        })
      });
      setShowAssetModal(false);
      setNewAsset({
        assetCode: "",
        assetName: "",
        category: "MACHINERY",
        acquisitionDate: new Date().toISOString().slice(0, 10),
        originalCost: "",
        residualValue: "0",
        usefulLifeMonths: "60",
        supplierOrBrand: "",
        notes: ""
      });
      loadData();
    } catch (err) {
      alert("Lỗi khi thêm tài sản: " + err);
    }
  };

  const handleCreateContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE_URL}/capital/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newContribution,
          amount: Number(newContribution.amount)
        })
      });
      setShowContributionModal(false);
      setNewContribution({
        contributionNo: `GV-${new Date().toISOString().slice(0, 7).replace("-", "")}-001`,
        contributionDate: new Date().toISOString().slice(0, 10),
        shareholderId: "Nguyễn Văn Đạt (Quản đốc)",
        amount: "",
        capitalType: "WORKING_CAPITAL",
        paymentMethod: "BANK",
        purpose: ""
      });
      loadData();
    } catch (err) {
      alert("Lỗi khi ghi nhận rót vốn: " + err);
    }
  };

  const filteredAssets = assetCategoryFilter === "ALL"
    ? assets
    : assets.filter(a => a.category === assetCategoryFilter);

  return (
    <AppShell activeModule="capital">
      <div className="workspace">
        {/* Breadcrumb Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div className="breadcrumb" style={{ margin: 0 }}>
            <span>Trang chủ</span>
            <span>/</span>
            <span>Quản trị Tài chính &amp; Vốn</span>
            <span>/</span>
            <span>Vốn Đầu tư Ban đầu &amp; Bài toán Kinh doanh</span>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="button"
              onClick={() => setShowContributionModal(true)}
              style={{ background: "#0284c7", color: "#fff", display: "inline-flex", alignItems: "center", gap: 6, fontSize: "13px" }}
            >
              <AppIcon name="Coins" size={15} />
              + Ghi nhận Rót vốn
            </button>
            <button
              className="button primary"
              onClick={() => setShowAssetModal(true)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "13px" }}
            >
              <AppIcon name="Plus" size={15} />
              + Thêm Tài sản / Máy móc
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: "flex", gap: "4px", margin: "16px 0 18px", borderBottom: "1px solid var(--line)", overflowX: "auto" }}>
          <button
            type="button"
            className="tab-button"
            onClick={() => setActiveTab("feasibility")}
            style={{
              padding: "10px 14px",
              border: "none",
              borderBottom: activeTab === "feasibility" ? "2px solid var(--brand)" : "2px solid transparent",
              background: "transparent",
              color: activeTab === "feasibility" ? "var(--ink)" : "var(--muted)",
              fontWeight: activeTab === "feasibility" ? 700 : 500,
              fontSize: "13.5px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              whiteSpace: "nowrap"
            }}
          >
            <AppIcon name="BarChart3" size={15} />
            Tổng quan hiệu quả
          </button>
          <button
            type="button"
            className="tab-button"
            onClick={() => setActiveTab("assets")}
            style={{
              padding: "10px 14px",
              border: "none",
              borderBottom: activeTab === "assets" ? "2px solid var(--brand)" : "2px solid transparent",
              background: "transparent",
              color: activeTab === "assets" ? "var(--ink)" : "var(--muted)",
              fontWeight: activeTab === "assets" ? 700 : 500,
              fontSize: "13.5px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              whiteSpace: "nowrap"
            }}
          >
            <AppIcon name="Cog" size={15} />
            Máy móc &amp; Khấu hao ({assets.length})
          </button>
          <button
            type="button"
            className="tab-button"
            onClick={() => setActiveTab("shareholders")}
            style={{
              padding: "10px 14px",
              border: "none",
              borderBottom: activeTab === "shareholders" ? "2px solid var(--brand)" : "2px solid transparent",
              background: "transparent",
              color: activeTab === "shareholders" ? "var(--ink)" : "var(--muted)",
              fontWeight: activeTab === "shareholders" ? 700 : 500,
              fontSize: "13.5px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              whiteSpace: "nowrap"
            }}
          >
            <AppIcon name="PieChart" size={15} />
            Cổ đông ({shareholders.length})
          </button>
          <button
            type="button"
            className="tab-button"
            onClick={() => setActiveTab("contributions")}
            style={{
              padding: "10px 14px",
              border: "none",
              borderBottom: activeTab === "contributions" ? "2px solid var(--brand)" : "2px solid transparent",
              background: "transparent",
              color: activeTab === "contributions" ? "var(--ink)" : "var(--muted)",
              fontWeight: activeTab === "contributions" ? 700 : 500,
              fontSize: "13.5px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              whiteSpace: "nowrap"
            }}
          >
            <AppIcon name="TrendingUp" size={15} />
            Lịch sử góp vốn ({contributions.length})
          </button>
        </div>

        {/* TAB 1: TỔNG QUAN HIỆU QUẢ (BENTO) */}
        {activeTab === "feasibility" && metrics && (
          <CapitalOverviewBento metrics={metrics} assets={assets} />
        )}

        {/* TAB 2: DANH MỤC MÁY MÓC & KHẤU HAO */}
        {activeTab === "assets" && (
          <section className="panel" style={{ padding: 0, overflow: "hidden" }}>
            <div className="subsection" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px" }}>
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0 }}>
                  Danh Mục Máy Móc &amp; Tài Sản Cố Định Xưởng ({filteredAssets.length})
                </h3>

              </div>

              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}><button
                  className="button primary"
                  onClick={() => setShowAssetModal(true)}
                  style={{ padding: "6px 12px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  <AppIcon name="Plus" size={14} />
                  Thêm máy móc
                </button>
              </div>
            </div>

            {(() => {
              const totalOriginalCost = filteredAssets.reduce((sum, a) => {
                const cost = a.id === inlineEditingId ? Number(inlineEditData.originalCost || 0) : a.originalCost;
                return sum + cost;
              }, 0);

              const totalMonthlyDepreciation = filteredAssets.reduce((sum, a) => {
                if (a.id === inlineEditingId) {
                  const liveDepr = Math.round(Number(inlineEditData.originalCost || 0) / Math.max(1, Number(inlineEditData.usefulLifeMonths || 60)));
                  return sum + liveDepr;
                }
                return sum + a.monthlyDepreciation;
              }, 0);

              const totalAccumulatedDepreciation = filteredAssets.reduce((sum, a) => sum + a.accumulatedDepreciation, 0);
              const totalCurrentBookValue = filteredAssets.reduce((sum, a) => {
                if (a.id === inlineEditingId) {
                  return sum + Math.max(0, Number(inlineEditData.originalCost || 0) - a.accumulatedDepreciation);
                }
                return sum + a.currentBookValue;
              }, 0);

              return (
                <div style={{ maxHeight: "calc(100vh - 280px)", minHeight: "360px", overflow: "auto" }}>
                  <table className="data-table tabular-nums" style={{ width: "100%", minWidth: "1050px" }}>
                    <thead >
                      <tr>
                        <th style={{ width: "85px" }}>Mã TS</th>
                        <th style={{ minWidth: "180px" }}>Tên Máy móc / Tài sản</th>
<th style={{ width: "95px" }}>Ngày mua</th>
                        <th style={{ textAlign: "right", width: "115px" }}>Nguyên giá</th>
                        <th style={{ textAlign: "center", width: "75px" }}>Thời gian</th>
                        <th style={{ textAlign: "right", width: "115px" }}>Khấu hao/tháng</th>
                        <th style={{ textAlign: "right", width: "110px" }}>Khấu hao lũy kế</th>
                        <th style={{ textAlign: "right", width: "115px" }}>Giá trị còn lại</th>
                        <th style={{ width: "140px" }}>Nhà cung cấp</th>
                        <th style={{ textAlign: "center", width: "95px", position: "sticky", right: 0, zIndex: 4, boxShadow: "-2px 0 4px rgba(0,0,0,0.04)" }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAssets.map((a) => {
                        const isEditing = inlineEditingId === a.id;
                        const liveMonthlyDepr = isEditing
                          ? Math.round(Number(inlineEditData.originalCost || 0) / Math.max(1, Number(inlineEditData.usefulLifeMonths || 60)))
                          : a.monthlyDepreciation;

                        if (isEditing) {
                          return (
                            <tr
                              key={a.id}
                              style={{
                                background: "#f0fdf4",
                                borderTop: "2px solid #059669",
                                borderBottom: "2px solid #059669"
                              }}
                            >
                              <td style={{ fontWeight: 700, color: "#0284c7" }}>
                                {a.assetCode}
                                <div style={{ fontSize: "10px", color: "#059669", fontWeight: 700 }}>[Đang sửa]</div>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={inlineEditData.assetName}
                                  onChange={(e) => setInlineEditData({ ...inlineEditData, assetName: e.target.value })}
                                  style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "4px 6px",
                                    fontSize: "12px",
                                    borderRadius: "4px",
                                    border: "1.5px solid #059669",
                                    background: "#ffffff"
                                  }}
                                  placeholder="Tên máy móc..."
                                />
                              </td>
<td>
                                <input
                                  type="date"
                                  value={inlineEditData.acquisitionDate}
                                  onChange={(e) => setInlineEditData({ ...inlineEditData, acquisitionDate: e.target.value })}
                                  style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "3px 2px",
                                    fontSize: "11px",
                                    borderRadius: "4px",
                                    border: "1.5px solid #059669",
                                    background: "#ffffff"
                                  }}
                                />
                              </td>
                              <td style={{ textAlign: "right" }}>
                                <input
                                  type="number"
                                  value={inlineEditData.originalCost}
                                  onChange={(e) => setInlineEditData({ ...inlineEditData, originalCost: Number(e.target.value) })}
                                  style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "4px 4px",
                                    fontSize: "12px",
                                    textAlign: "right",
                                    borderRadius: "4px",
                                    border: "1.5px solid #059669",
                                    background: "#ffffff",
                                    fontFamily: "var(--font-mono, monospace)",
                                    fontWeight: 700
                                  }}
                                />
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
                                  <input
                                    type="number"
                                    value={inlineEditData.usefulLifeMonths}
                                    onChange={(e) => setInlineEditData({ ...inlineEditData, usefulLifeMonths: Number(e.target.value) })}
                                    style={{
                                      width: "40px",
                                      boxSizing: "border-box",
                                      padding: "3px 2px",
                                      fontSize: "11.5px",
                                      textAlign: "center",
                                      borderRadius: "4px",
                                      border: "1.5px solid #059669",
                                      background: "#ffffff"
                                    }}
                                  />
                                  <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>th</span>
                                </div>
                              </td>
                              <td style={{ textAlign: "right", color: "#d97706", fontWeight: 800, fontFamily: "var(--font-mono, monospace)" }}>
                                {currency.format(liveMonthlyDepr)}
                              </td>
                              <td style={{ textAlign: "right", color: "#64748b", fontFamily: "var(--font-mono, monospace)" }}>
                                {currency.format(a.accumulatedDepreciation)}
                              </td>
                              <td style={{ textAlign: "right", fontWeight: 700, color: "#16a34a", fontFamily: "var(--font-mono, monospace)" }}>
                                {currency.format(Math.max(0, Number(inlineEditData.originalCost || 0) - a.accumulatedDepreciation))}
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={inlineEditData.supplierOrBrand}
                                  onChange={(e) => setInlineEditData({ ...inlineEditData, supplierOrBrand: e.target.value })}
                                  style={{
                                    width: "100%",
                                    boxSizing: "border-box",
                                    padding: "4px 6px",
                                    fontSize: "11px",
                                    borderRadius: "4px",
                                    border: "1.5px solid #059669",
                                    background: "#ffffff"
                                  }}
                                  placeholder="Nhà cung ứng..."
                                />
                              </td>
                              <td style={{ textAlign: "center", whiteSpace: "nowrap", position: "sticky", right: 0, background: "#f0fdf4", zIndex: 3, boxShadow: "-2px 0 4px rgba(0,0,0,0.06)" }}>
                                <div style={{ display: "flex", gap: "4px", justifyContent: "center", alignItems: "center" }}>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveInlineEdit(a.id)}
                                    style={{
                                      padding: "4px 8px",
                                      fontSize: "11px",
                                      background: "var(--brand)",
                                      color: "#ffffff",
                                      border: "none",
                                      borderRadius: "4px",
                                      cursor: "pointer",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 2,
                                      fontWeight: 700
                                    }}
                                    title="Lưu thay đổi vào hệ thống"
                                  >
                                    <AppIcon name="Check" size={12} />
                                    Lưu
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCancelInlineEdit}
                                    style={{
                                      padding: "4px 7px",
                                      fontSize: "11px",
                                      background: "#f1f5f9",
                                      color: "#64748b",
                                      border: "1px solid #cbd5e1",
                                      borderRadius: "4px",
                                      cursor: "pointer",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 2
                                    }}
                                    title="Hủy sửa"
                                  >
                                    <AppIcon name="X" size={11} />
                                    Hủy
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr key={a.id}>
                            <td style={{ fontWeight: 700, color: "#0284c7" }}>{a.assetCode}</td>
                            <td>
                              <strong>{a.assetName}</strong>
                            </td>
<td>{a.acquisitionDate}</td>
                            <td style={{ textAlign: "right", fontWeight: 700, fontFamily: "var(--font-mono, monospace)" }}>
                              {currency.format(a.originalCost)}
                            </td>
                            <td style={{ textAlign: "center" }}>{a.usefulLifeMonths} tháng</td>
                            <td style={{ textAlign: "right", color: "#d97706", fontWeight: 600, fontFamily: "var(--font-mono, monospace)" }}>
                              {currency.format(a.monthlyDepreciation)}
                            </td>
                            <td style={{ textAlign: "right", color: "#64748b", fontFamily: "var(--font-mono, monospace)" }}>
                              {currency.format(a.accumulatedDepreciation)}
                            </td>
                            <td style={{ textAlign: "right", fontWeight: 700, color: "#16a34a", fontFamily: "var(--font-mono, monospace)" }}>
                              {currency.format(a.currentBookValue)}
                            </td>
                            <td style={{ fontSize: "12px", color: "var(--muted)" }}>{a.supplierOrBrand}</td>
                            <td style={{ textAlign: "center", position: "sticky", right: 0, background: "#ffffff", zIndex: 2, boxShadow: "-2px 0 4px rgba(0,0,0,0.04)" }}>
                              <button
                                type="button"
                                className="button"
                                onClick={() => handleStartInlineEdit(a)}
                                style={{
                                  padding: "4px 8px",
                                  fontSize: "12px",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  color: "#0284c7",
                                  borderColor: "#bae6fd",
                                  background: "#f0f9ff"
                                }}
                                title="Chỉnh sửa in-line trực tiếp trên bảng"
                              >
                                <AppIcon name="Edit" size={13} />
                                Sửa
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot style={{ position: "sticky", bottom: 0, zIndex: 2 }}>
                      <tr style={{ background: "var(--surface-2)", borderTop: "2px solid var(--brand)", boxShadow: "0 -2px 6px rgba(0,0,0,0.04)" }}>
                        <td colSpan={3} style={{ color: "#065f46", fontSize: "13px", padding: "12px 14px" }}>
                          <strong>TỔNG CỘNG ({filteredAssets.length} máy móc &amp; tài sản):</strong>
                        </td>
                        <td style={{ textAlign: "right", color: "#0284c7", fontWeight: 800, fontSize: "13.5px", fontFamily: "var(--font-mono, monospace)" }}>
                          {currency.format(totalOriginalCost)}
                        </td>
                        <td style={{ textAlign: "center", color: "var(--muted)" }}>—</td>
                        <td style={{ textAlign: "right", color: "#b45309", fontWeight: 800, fontSize: "13.5px", fontFamily: "var(--font-mono, monospace)", background: "#fef3c7" }}>
                          <div style={{ fontSize: "10px", color: "#92400e", fontWeight: 700, textTransform: "uppercase" }}>Tổng Khấu Hao 1 Tháng</div>
                          {currency.format(totalMonthlyDepreciation)} / tháng
                        </td>
                        <td style={{ textAlign: "right", color: "#64748b", fontWeight: 700, fontSize: "13px", fontFamily: "var(--font-mono, monospace)" }}>
                          {currency.format(totalAccumulatedDepreciation)}
                        </td>
                        <td style={{ textAlign: "right", color: "#16a34a", fontWeight: 800, fontSize: "13.5px", fontFamily: "var(--font-mono, monospace)" }}>
                          {currency.format(totalCurrentBookValue)}
                        </td>
                        <td></td>
                        <td style={{ textAlign: "center", color: "var(--muted)", position: "sticky", right: 0, background: "#f0fdf4", zIndex: 3, boxShadow: "-2px 0 4px rgba(0,0,0,0.04)" }}>—</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              );
            })()}</section>
        )}

        {/* TAB 3: CƠ CẤU CỔ ĐÔNG SÁNG LẬP */}
        {activeTab === "shareholders" && (
          <section className="panel" style={{ padding: 0, overflow: "hidden" }}>
            <div className="subsection" style={{ padding: "16px 20px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0 }}>
                Cơ Cấu Cổ Đông Sáng Lập &amp; Vốn Cam Kết ({shareholders.length})
              </h3>
              <span className="module-meta">Tỷ lệ sở hữu và tiến độ giải ngân vốn đầu tư xưởng ép dầu</span>
            </div>

            <div style={{ maxHeight: "calc(100vh - 280px)", minHeight: "360px", overflow: "auto" }}>
              <table className="data-table">
                <thead >
                  <tr>
                    <th>Mã CĐ</th>
                    <th>Họ và Tên Cổ đông</th>
                    <th>Vai trò</th>
                    <th style={{ textAlign: "center" }}>Tỷ lệ cổ phần</th>
                    <th style={{ textAlign: "right" }}>Vốn cam kết</th>
                    <th style={{ textAlign: "right" }}>Vốn thực góp</th>
                    <th style={{ textAlign: "right" }}>Vốn còn lại</th>
                    <th>Số điện thoại</th>
                    <th>Ngày tham gia</th>
                    <th>Trạng thái góp vốn</th>
                  </tr>
                </thead>
                <tbody>
                  {shareholders.map((s) => {
                    const isFullyContributed = s.remainingCapital <= 0;
                    return (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 700 }}>{s.shareholderCode}</td>
                        <td>
                          <strong>{s.name}</strong>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              padding: "3px 8px",
                              borderRadius: "12px",
                              fontSize: "11px",
                              fontWeight: 700,
                              background: s.role === "FOUNDER" ? "#dcfce7" : "#ede9fe",
                              color: s.role === "FOUNDER" ? "#15803d" : "#6d28d9"
                            }}
                          >
                            {s.role === "FOUNDER" ? "Sáng lập" : s.role === "INVESTOR" ? "Nhà đầu tư" : "Kỹ thuật"}
                          </span>
                        </td>
                        <td style={{ textAlign: "center", fontWeight: 700, color: "#0284c7" }}>
                          {s.ownershipPercentage}%
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>
                          {currency.format(s.committedCapital)}
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 700, color: "#16a34a" }}>
                          {currency.format(s.contributedCapital)}
                        </td>
                        <td style={{ textAlign: "right", color: isFullyContributed ? "#16a34a" : "#dc2626" }}>
                          {currency.format(s.remainingCapital)}
                        </td>
                        <td>{s.phoneNumber || "—"}</td>
                        <td>{s.joinDate}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: isFullyContributed ? "#dcfce7" : "#fef3c7",
                              color: isFullyContributed ? "#15803d" : "#92400e",
                              fontWeight: 700,
                              fontSize: "11px"
                            }}
                          >
                            {isFullyContributed ? "Đã góp đủ 100%" : `Đã góp ${((s.contributedCapital / s.committedCapital) * 100).toFixed(0)}%`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: LỊCH SỬ CÁC ĐỢT RÓT VỐN */}
        {activeTab === "contributions" && (
          <section className="panel" style={{ padding: 0, overflow: "hidden" }}>
            <div className="subsection" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px" }}>
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0 }}>
                  Nhật Ký Các Đợt Rót Vốn Cổ Đông ({contributions.length})
                </h3>

              </div>

              <button
                className="button primary"
                onClick={() => setShowContributionModal(true)}
                style={{ padding: "6px 12px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 4 }}
              >
                <AppIcon name="Coins" size={14} />
                + Ghi nhận rót vốn
              </button>
            </div>

            <div style={{ maxHeight: "calc(100vh - 280px)", minHeight: "360px", overflow: "auto" }}>
              <table className="data-table">
                <thead >
                  <tr>
                    <th>Số phiếu</th>
                    <th>Ngày rót vốn</th>
                    <th>Cổ đông góp vốn</th>
                    <th>Mục đích rót vốn</th>
                    <th style={{ textAlign: "right" }}>Số tiền rót (VNĐ)</th>
                    <th>Hình thức</th>
                    <th>Nội dung chi tiết</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {contributions.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700, color: "#0284c7" }}>{c.contributionNo}</td>
                      <td>{c.contributionDate}</td>
                      <td>
                        <strong>{c.shareholderName}</strong>
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "11px",
                            fontWeight: 700,
                            background: c.capitalType === "INITIAL_CAPEX" ? "#e0f2fe" : "#fef3c7",
                            color: c.capitalType === "INITIAL_CAPEX" ? "#0369a1" : "#92400e"
                          }}
                        >
                          {c.capitalType === "INITIAL_CAPEX" ? "Vốn máy móc / xưởng" : "Vốn lưu động mua dừa"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 700, color: "#16a34a", fontFamily: "var(--font-mono, monospace)" }}>
                        {currency.format(c.amount)}
                      </td>
                      <td>
                        <span style={{ fontSize: "12px", display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <AppIcon name={c.paymentMethod === "BANK" ? "Landmark" : "Coins"} size={13} />
                          {c.paymentMethod === "BANK" ? "Chuyển khoản NH" : "Tiền mặt"}
                        </span>
                      </td>
                      <td style={{ fontSize: "12px", color: "var(--muted)", maxWidth: "300px" }}>{c.purpose}</td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background: "#dcfce7",
                            color: "#15803d",
                            fontWeight: 700,
                            fontSize: "11px"
                          }}
                        >
                          Đã vào sổ quỹ
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* MODAL: THÊM TÀI SẢN MÁY MÓC */}
        {showAssetModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ background: "#fff", borderRadius: "10px", width: "540px", padding: "24px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>Thêm Máy Móc / Tài Sản Cố Định</h3>
                <button type="button" onClick={() => setShowAssetModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <AppIcon name="X" size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateAsset}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Mã tài sản *</label>
                    <input
                      type="text"
                      required
                      value={newAsset.assetCode}
                      onChange={(e) => setNewAsset({ ...newAsset, assetCode: e.target.value })}
                      placeholder="TSCD-DC03"
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Nhóm tài sản *</label>
                    <select
                      value={newAsset.category}
                      onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })}
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    >
                      <option value="MACHINERY">Máy móc ép / sấy / lọc</option>
                      <option value="INFRASTRUCTURE">Nhà xưởng &amp; Hạ tầng</option>
                      <option value="STORAGE_TANK">Bồn Inox chứa dầu</option>
                      <option value="VEHICLE_SCALE">Trạm cân xe tải</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600 }}>Tên máy móc / Thiết bị *</label>
                  <input
                    type="text"
                    required
                    value={newAsset.assetName}
                    onChange={(e) => setNewAsset({ ...newAsset, assetName: e.target.value })}
                    placeholder="Máy ép dầu trục vít công suất 35 tấn/ngày..."
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Nguyên giá đầu tư (VNĐ) *</label>
                    <input
                      type="number"
                      required
                      value={newAsset.originalCost}
                      onChange={(e) => setNewAsset({ ...newAsset, originalCost: e.target.value })}
                      placeholder="450000000"
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Thời gian khấu hao (tháng) *</label>
                    <input
                      type="number"
                      required
                      value={newAsset.usefulLifeMonths}
                      onChange={(e) => setNewAsset({ ...newAsset, usefulLifeMonths: e.target.value })}
                      placeholder="60"
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600 }}>Nhà sản xuất / Nhà cung ứng</label>
                  <input
                    type="text"
                    value={newAsset.supplierOrBrand}
                    onChange={(e) => setNewAsset({ ...newAsset, supplierOrBrand: e.target.value })}
                    placeholder="Cơ khí Tân Phát Bến Tre"
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button type="button" className="button" onClick={() => setShowAssetModal(false)}>Hủy</button>
                  <button type="submit" className="button primary">Lưu máy móc vào hệ thống</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: GHI NHẬN RÓT VỐN */}
        {showContributionModal && (
          <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ background: "#fff", borderRadius: "10px", width: "520px", padding: "24px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>Ghi Nhận Đợt Rót Vốn Cổ Đông</h3>
                <button type="button" onClick={() => setShowContributionModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <AppIcon name="X" size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateContribution}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Số phiếu góp vốn *</label>
                    <input
                      type="text"
                      required
                      value={newContribution.contributionNo}
                      onChange={(e) => setNewContribution({ ...newContribution, contributionNo: e.target.value })}
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Ngày rót vốn *</label>
                    <input
                      type="date"
                      required
                      value={newContribution.contributionDate}
                      onChange={(e) => setNewContribution({ ...newContribution, contributionDate: e.target.value })}
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600 }}>Cổ đông góp vốn *</label>
                  <select
                    value={newContribution.shareholderId}
                    onChange={(e) => setNewContribution({ ...newContribution, shareholderId: e.target.value })}
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                  >
                    {shareholders.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.ownershipPercentage}%) - Còn thiếu: {currency.format(s.remainingCapital)}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Số tiền rót (VNĐ) *</label>
                    <input
                      type="number"
                      required
                      value={newContribution.amount}
                      onChange={(e) => setNewContribution({ ...newContribution, amount: e.target.value })}
                      placeholder="200000000"
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600 }}>Loại vốn rót *</label>
                    <select
                      value={newContribution.capitalType}
                      onChange={(e) => setNewContribution({ ...newContribution, capitalType: e.target.value as any })}
                      style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                    >
                      <option value="WORKING_CAPITAL">Vốn lưu động (Mua dừa / vận hành)</option>
                      <option value="INITIAL_CAPEX">Vốn đầu tư máy móc / xưởng</option>
                      <option value="EXPANSION_CAPEX">Vốn mở rộng công suất ép</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600 }}>Nội dung chi tiết mục đích rót vốn *</label>
                  <input
                    type="text"
                    required
                    value={newContribution.purpose}
                    onChange={(e) => setNewContribution({ ...newContribution, purpose: e.target.value })}
                    placeholder="Rót vốn thu mua dừa vụ thu hoạch cao điểm..."
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid var(--line)", marginTop: "4px" }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button type="button" className="button" onClick={() => setShowContributionModal(false)}>Hủy</button>
                  <button type="submit" className="button primary">Xác nhận vào sổ vốn</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
