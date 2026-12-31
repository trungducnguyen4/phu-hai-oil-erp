import React, { useCallback, useEffect, useState } from "react";
import { AppIcon } from "./icons";
import { HelpTooltip } from "./help-tooltip";
import { supabase, getAccessToken } from "../lib/supabase";
import { API_BASE_URL, fetchApi } from "../lib/api";

type ActionKey = "view" | "create" | "edit" | "delete" | "approve";
type FeaturePerms = Record<ActionKey, boolean>;
type RolePermsMap = Record<string, Record<string, FeaturePerms>>;

interface RoleItem {
  code: "admin" | "director" | "accountant" | "warehouse";
  name: string;
  username: string;
  subtitle: string;
}

const ROLES: RoleItem[] = [
  { code: "admin", name: "Quản trị Hệ thống (Admin)", username: "admin1", subtitle: "SystemAdmin" },
  { code: "director", name: "Giám đốc / Chủ xưởng", username: "giamdoc1", subtitle: "GiamDoc" },
  { code: "accountant", name: "Kế toán Tổng hợp", username: "ketoan1", subtitle: "KeToan" },
  { code: "warehouse", name: "Thủ kho & Vận hành", username: "thukho1", subtitle: "ThuKho" }
];

const FEATURE_GROUPS: Array<{
  group: string;
  items: Array<{ id: string; label: string }>;
}> = [
  {
    group: "Hệ thống",
    items: [
      { id: "sys_accounts", label: "Quản lý tài khoản & Phân quyền" },
      { id: "sys_audit", label: "Nhật ký hệ thống (Audit Log)" },
      { id: "sys_settings", label: "Cấu hình doanh nghiệp & Định mức" },
      { id: "sys_bank_vat", label: "Cấu hình ngân hàng & Thuế VAT" },
      { id: "sys_backup", label: "Sao lưu & Khôi phục dữ liệu" }
    ]
  },
  {
    group: "Vận hành Xưởng & Thu mua",
    items: [
      { id: "ops_copra_slip", label: "Phiếu cân cơm dừa (Mẫu 01/TNDN)" },
      { id: "ops_vat_in", label: "Hóa đơn VAT đầu vào & Đọc XML" },
      { id: "ops_batches", label: "Ghi nhận Mẻ Ép / Lọc dầu" },
      { id: "ops_ranking", label: "Đánh giá & Xếp hạng thương lái" },
      { id: "ops_traders", label: "Danh mục thương lái & đối tác" }
    ]
  },
  {
    group: "Bán hàng, Thu chi & Công nợ",
    items: [
      { id: "fin_sales", label: "Hóa đơn Đầu ra / Xuất bán" },
      { id: "fin_cash", label: "Thu chi Tiền mặt & Ngân hàng" },
      { id: "fin_recon", label: "Nhập sao kê & Đối soát NH" },
      { id: "fin_debts", label: "Công nợ (TK 131/331) & Tất toán" }
    ]
  },
  {
    group: "Kế toán Thuế & Quản trị Vốn",
    items: [
      { id: "acc_costing", label: "Tính Giá thành & Lãi/Lỗ (P&L)" },
      { id: "acc_bctc", label: "Báo cáo Tài chính (Mẫu B 02 – DNN)" },
      { id: "acc_capital", label: "Vốn Đầu tư & Giả lập hoàn vốn" },
      { id: "acc_close", label: "Chốt sổ tháng & Tổng hợp 01/TNDN" }
    ]
  }
];

const ACTIONS: Array<{ key: ActionKey; label: string }> = [
  { key: "view", label: "Xem" },
  { key: "create", label: "Thêm" },
  { key: "edit", label: "Sửa" },
  { key: "delete", label: "Xóa" },
  { key: "approve", label: "Duyệt" }
];

function p(view: boolean, create = false, edit = false, del = false, approve = false): FeaturePerms {
  return { view, create, edit, delete: del, approve };
}

function buildDefaultPermissions(): RolePermsMap {
  const allIds = FEATURE_GROUPS.flatMap((g) => g.items.map((i) => i.id));
  const adminMap: Record<string, FeaturePerms> = {};
  for (const id of allIds) adminMap[id] = p(true, true, true, true, true);

  return {
    admin: adminMap,
    director: {
      sys_accounts: p(false),
      sys_audit: p(true),
      sys_settings: p(true, false, true, false, true),
      sys_bank_vat: p(true),
      sys_backup: p(true, true, false, false, true),
      ops_copra_slip: p(true, false, false, false, true),
      ops_vat_in: p(true, false, false, false, true),
      ops_batches: p(true),
      ops_ranking: p(true),
      ops_traders: p(true),
      fin_sales: p(true),
      fin_cash: p(true, false, false, false, true),
      fin_recon: p(true),
      fin_debts: p(true),
      acc_costing: p(true),
      acc_bctc: p(true, false, false, false, true),
      acc_capital: p(true, true, true, false, true),
      acc_close: p(true, false, false, false, true)
    },
    accountant: {
      sys_accounts: p(false),
      sys_audit: p(true),
      sys_settings: p(true, false, true),
      sys_bank_vat: p(true, true, true),
      sys_backup: p(true, true),
      ops_copra_slip: p(true, true, true),
      ops_vat_in: p(true, true, true, true),
      ops_batches: p(true),
      ops_ranking: p(true),
      ops_traders: p(true, true, true),
      fin_sales: p(true, true, true),
      fin_cash: p(true, true, true),
      fin_recon: p(true, true, true),
      fin_debts: p(true, true, true),
      acc_costing: p(true, true, true),
      acc_bctc: p(true, true),
      acc_capital: p(true, true, true),
      acc_close: p(true, true, true)
    },
    warehouse: {
      sys_accounts: p(false),
      sys_audit: p(false),
      sys_settings: p(false),
      sys_bank_vat: p(false),
      sys_backup: p(false),
      ops_copra_slip: p(true, true, true),
      ops_vat_in: p(false),
      ops_batches: p(true, true, true),
      ops_ranking: p(true),
      ops_traders: p(true, true),
      fin_sales: p(false),
      fin_cash: p(false),
      fin_recon: p(false),
      fin_debts: p(false),
      acc_costing: p(false),
      acc_bctc: p(false),
      acc_capital: p(false),
      acc_close: p(false)
    }
  };
}

function evaluatePasswordStrength(pwd: string) {
  if (!pwd) return { label: "Chưa nhập", color: "#94a3b8", meetsPolicy: false };
  if (pwd.length >= 12) return { label: "Mạnh (Đạt chuẩn OWASP)", color: "#047857", meetsPolicy: true };
  if (pwd.length >= 8) return { label: "Đạt tối thiểu (≥ 8 ký tự)", color: "#b45309", meetsPolicy: true };
  return { label: "Cần tối thiểu 8 ký tự", color: "#b91c1c", meetsPolicy: false };
}

export function SecurityMfaPanel({
  onNotice
}: {
  onNotice: (type: "success" | "error", message: string) => void;
}) {
  const [currentUser, setCurrentUser] = useState<{ username?: string; email?: string; role?: string } | null>(null);
  const [selectedRole, setSelectedRole] = useState<RoleItem["code"]>("director");
  const [permsMap, setPermsMap] = useState<RolePermsMap>(buildDefaultPermissions);
  const [savingPerms, setSavingPerms] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const loadData = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const u = (data?.user as any) || null;
    setCurrentUser(u);
    if (u?.role === "admin") {
      try {
        const res = await fetchApi<{ permissions: RolePermsMap | null }>("/system/rbac-permissions");
        if (res?.permissions) {
          setPermsMap((prev) => ({ ...prev, ...res.permissions }));
        }
      } catch {
        // fallback to default permissions
      }
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isAdmin = currentUser?.role === "admin";
  const pwdStrength = evaluatePasswordStrength(newPassword);
  const activeRoleObj = ROLES.find((r) => r.code === selectedRole) || ROLES[0];
  const rolePerms = permsMap[selectedRole] || {};

  const togglePerm = (featureId: string, action: ActionKey) => {
    if (selectedRole === "admin") return; // Admin always retains full access
    setPermsMap((prev) => {
      const curRole = prev[selectedRole] || {};
      const curFeat = curRole[featureId] || p(false);
      return {
        ...prev,
        [selectedRole]: {
          ...curRole,
          [featureId]: { ...curFeat, [action]: !curFeat[action] }
        }
      };
    });
  };

  const handleSavePermissions = async () => {
    setSavingPerms(true);
    try {
      const token = await getAccessToken();
      const res = await fetch(`${API_BASE_URL}/system/rbac-permissions`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ permissions: permsMap })
      });
      if (!res.ok) throw new Error("Không thể lưu phân quyền.");
      onNotice("success", `Đã lưu cấu hình phân quyền cho vai trò ${activeRoleObj.name}!`);
    } catch (err: any) {
      onNotice("error", err?.message || "Lỗi khi lưu phân quyền.");
    } finally {
      setSavingPerms(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwdStrength.meetsPolicy) {
      onNotice("error", "Mật khẩu mới cần dài tối thiểu 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotice("error", "Mật khẩu nhập lại không khớp.");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      setNewPassword("");
      setConfirmPassword("");
      onNotice("success", "Đã cập nhật mật khẩu mới thành công!");
    } catch (err: any) {
      onNotice("error", err?.message || "Không thể đổi mật khẩu.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* ADMIN ONLY: 2-Pane Role List + 5-Action Checkbox Matrix */}
      {isAdmin && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(230px, 270px) 1fr",
            gap: 16,
            alignItems: "start"
          }}
        >
          {/* Left Pane: Roles list */}
          <div className="panel" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", padding: "4px 8px", textTransform: "uppercase" }}>
              Nhóm quyền ({ROLES.length})
            </div>
            {ROLES.map((r) => {
              const active = selectedRole === r.code;
              return (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => setSelectedRole(r.code)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: active ? "1px solid var(--brand)" : "1px solid transparent",
                    background: active ? "#faf6f1" : "transparent",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: active ? "var(--brand-strong)" : "var(--ink)" }}>
                      {r.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>
                      {r.subtitle} • <code>{r.username}</code>
                    </div>
                  </div>
                  <AppIcon name="Edit3" size={14} style={{ color: active ? "var(--brand)" : "#94a3b8", flexShrink: 0 }} />
                </button>
              );
            })}
          </div>

          {/* Right Pane: Grouped 5-Action Checkbox Matrix */}
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="subsection" style={{ marginBottom: 0 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                  <AppIcon name="ShieldCheck" size={17} style={{ color: "var(--brand)" }} />
                  Phân quyền chi tiết: {activeRoleObj.name}
                  <HelpTooltip text="Tích chọn từng quyền (Xem / Thêm / Sửa / Xóa / Duyệt) cho nhóm vai trò đang chọn rồi bấm Lưu phân quyền." />
                </h3>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                  Tài khoản áp dụng: <code>{activeRoleObj.username}</code>
                  {selectedRole === "admin" ? " (Admin cao nhất mặc định có toàn quyền)" : ""}
                </div>
              </div>
              {selectedRole !== "admin" && (
                <button type="button" className="button primary" disabled={savingPerms} onClick={handleSavePermissions}>
                  {savingPerms ? "Đang lưu..." : "Lưu phân quyền"}
                </button>
              )}
            </div>

            {FEATURE_GROUPS.map((grp) => (
              <div key={grp.group}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)", marginBottom: 8 }}>
                  {grp.group}
                </div>
                <div className="table-scroll" style={{ border: "1px solid var(--line)", borderRadius: 8 }}>
                  <table className="data-table compact" style={{ width: "100%", margin: 0 }}>
                    <thead>
                      <tr>
                        <th style={{ minWidth: 240 }}>Chức năng</th>
                        {ACTIONS.map((a) => (
                          <th key={a.key} style={{ width: 72, textAlign: "center" }}>
                            {a.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {grp.items.map((item) => {
                        const fp = rolePerms[item.id] || p(false);
                        return (
                          <tr key={item.id}>
                            <td style={{ fontSize: 13, fontWeight: 500, color: "var(--ink)" }}>{item.label}</td>
                            {ACTIONS.map((a) => (
                              <td key={a.key} style={{ textAlign: "center" }}>
                                <input
                                  type="checkbox"
                                  checked={Boolean(fp[a.key])}
                                  disabled={selectedRole === "admin"}
                                  onChange={() => togglePerm(item.id, a.key)}
                                  style={{
                                    width: 16,
                                    height: 16,
                                    accentColor: "var(--brand)",
                                    cursor: selectedRole === "admin" ? "not-allowed" : "pointer"
                                  }}
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Password Change Form (All Users) */}
      <form onSubmit={handleChangePassword} className="panel" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="subsection" style={{ marginBottom: 0 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <AppIcon name="Cog" size={17} style={{ color: "var(--brand)" }} />
            Đổi Mật khẩu Tài khoản Hiện tại
          </h3>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Đang đăng nhập: <strong style={{ color: "var(--ink)" }}>{currentUser?.username || currentUser?.email || "—"}</strong>
          </span>
        </div>

        <div className="form-grid">
          <div className="form-field span-6">
            <label>Mật khẩu mới *</label>
            <input
              type="password"
              autoComplete="new-password"
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 8–12 ký tự..."
              required
            />
            <div style={{ fontSize: 12, fontWeight: 600, color: pwdStrength.color, marginTop: 4 }}>
              Độ mạnh: {pwdStrength.label}
            </div>
          </div>
          <div className="form-field span-6">
            <label>Xác nhận mật khẩu mới *</label>
            <input
              type="password"
              autoComplete="new-password"
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới..."
              required
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" className="button" onClick={() => { setNewPassword(""); setConfirmPassword(""); }}>
            Làm mới form
          </button>
          <button type="submit" className="button primary" disabled={savingPassword || !pwdStrength.meetsPolicy}>
            {savingPassword ? "Đang lưu..." : "Lưu mật khẩu mới"}
          </button>
        </div>
      </form>
    </div>
  );
}
