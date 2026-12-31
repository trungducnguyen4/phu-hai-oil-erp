import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { workitModules } from "@domain/index";
import { supabase, type LocalAuthUser } from "../lib/supabase";
import { AppIcon } from "./icons";
import { ActivityTimeline } from "./activity-timeline";

const ROLE_ALLOWED_MODULES: Record<string, Set<string>> = {
  admin: new Set(["dashboard", "purchasing", "inventory", "sales", "cash", "receivables", "accounting", "capital", "masterData", "system"]),
  director: new Set(["dashboard", "purchasing", "inventory", "sales", "cash", "receivables", "accounting", "capital", "masterData", "system"]),
  accountant: new Set(["dashboard", "purchasing", "inventory", "sales", "cash", "receivables", "accounting", "masterData"]),
  warehouse: new Set(["dashboard", "purchasing", "inventory", "masterData"])
};

const ROLE_META: Record<string, { initials: string; label: string }> = {
  admin: { initials: "AD", label: "Quản trị Hệ thống" },
  director: { initials: "GĐ", label: "Giám đốc / Chủ xưởng" },
  accountant: { initials: "KT", label: "Kế toán Tổng hợp" },
  warehouse: { initials: "TK", label: "Thủ kho & Vận hành" }
};

export function AppShell({ children, activeModule = "accounting" }: { children: React.ReactNode; activeModule?: string }) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activityDrawerOpen, setActivityDrawerOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<LocalAuthUser | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSidebarCollapsed(localStorage.getItem("daudua_sidebar_collapsed") === "1");
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setCurrentUser(data.session.user);
      }
    });
  }, []);

  const userRole = currentUser?.role || "admin";
  const allowedModules = ROLE_ALLOWED_MODULES[userRole] || ROLE_ALLOWED_MODULES.warehouse;
  const isModuleAllowed = !currentUser || allowedModules.has(activeModule);
  const roleMeta = ROLE_META[userRole] || { initials: "NV", label: userRole };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("daudua_sidebar_collapsed", next ? "1" : "0");
      }
      return next;
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  return (
    <div className={`app-shell ${sidebarCollapsed ? "is-sidebar-collapsed" : ""}`}>
      <style>{`
        .desktop-sidebar-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 7px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          cursor: pointer;
          flex-shrink: 0;
        }
        .desktop-sidebar-toggle:hover {
          background: #f1f5f9;
        }
        @media (max-width: 1024px) {
          .desktop-sidebar-toggle {
            display: none;
          }
        }
        @media (min-width: 1025px) {
          .app-shell.is-sidebar-collapsed {
            grid-template-columns: 0 1fr !important;
          }
          .app-shell.is-sidebar-collapsed .sidebar {
            width: 0 !important;
            min-width: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            border: none !important;
          }
        }
      `}</style>
      {/* Mobile Backdrop */}
      <div
        className={`sidebar-backdrop ${mobileMenuOpen ? "is-open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
          <a href="/dashboard" className="brand" style={{ marginBottom: 0 }} onClick={() => setMobileMenuOpen(false)}>
            <span
              className="brand-mark"
              style={{
                background: "#18181b",
                border: "1px solid rgba(212, 177, 142, 0.55)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
                borderRadius: "10px",
                overflow: "hidden",
                padding: 0,
                display: "block"
              }}
            >
              <img
                src="/phu-hai-oil-logo.jpg"
                alt="Phú Hải Oil"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </span>
            <span>
              <span className="brand-title" style={{ letterSpacing: "0.01em" }}>Phú Hải Oil</span>
              <span className="brand-subtitle">Quản trị Xưởng &amp; Giá thành</span>
            </span>
          </a>
          <button
            type="button"
            className="mobile-nav-toggle"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Đóng menu"
            style={{ color: "#ffffff", borderColor: "rgba(255, 255, 255, 0.2)" }}
          >
            <AppIcon name="X" size={18} />
          </button>
        </div>

        <nav className="nav-section" aria-label="Tổng quan điều hành">
          <p className="nav-section-title">Trung tâm Điều hành</p>
          <a
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className={`module-link ${activeModule === "dashboard" ? "is-active" : ""}`}
          >
            <span className="module-icon">
              <AppIcon name="LayoutGrid" />
            </span>
            <span className="module-copy">
              <span className="module-name">Trang chủ</span>
            </span>
          </a>
        </nav>

        <nav className="nav-section" aria-label="Vận hành xưởng và sản xuất">
          <p className="nav-section-title">Vận hành Xưởng &amp; Sản xuất</p>
          {["purchasing", "inventory", "sales"]
            .filter((key) => allowedModules.has(key))
            .map((key) => workitModules.find((m) => m.key === key))
            .filter((m): m is NonNullable<typeof m> => Boolean(m))
            .map((module) => (
              <a
                key={module.key}
                href={module.route}
                onClick={() => setMobileMenuOpen(false)}
                className={`module-link ${activeModule === module.key ? "is-active" : ""}`}
              >
                <span className="module-icon">
                  <AppIcon name={module.icon} />
                </span>
                <span className="module-copy">
                  <span className="module-name">{module.name}</span>
                </span>
              </a>
            ))}
        </nav>

        {["cash", "receivables"].some((key) => allowedModules.has(key)) && (
          <nav className="nav-section" aria-label="Dòng tiền và công nợ">
            <p className="nav-section-title">Dòng tiền &amp; Công nợ</p>
            {["cash", "receivables"]
              .filter((key) => allowedModules.has(key))
              .map((key) => workitModules.find((m) => m.key === key))
              .filter((m): m is NonNullable<typeof m> => Boolean(m))
              .map((module) => (
                <a
                  key={module.key}
                  href={module.route}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`module-link ${activeModule === module.key ? "is-active" : ""}`}
                >
                  <span className="module-icon">
                    <AppIcon name={module.icon} />
                  </span>
                  <span className="module-copy">
                    <span className="module-name">{module.name}</span>
                  </span>
                </a>
              ))}
          </nav>
        )}

        {["accounting", "capital"].some((key) => allowedModules.has(key)) && (
          <nav className="nav-section" aria-label="Kế toán thuế và quản trị vốn">
            <p className="nav-section-title">Kế toán Thuế &amp; Quản trị Vốn</p>
            {["accounting", "capital"]
              .filter((key) => allowedModules.has(key))
              .map((key) => workitModules.find((m) => m.key === key))
              .filter((m): m is NonNullable<typeof m> => Boolean(m))
              .map((module) => (
                <a
                  key={module.key}
                  href={module.route}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`module-link ${activeModule === module.key ? "is-active" : ""}`}
                >
                  <span className="module-icon">
                    <AppIcon name={module.icon} />
                  </span>
                  <span className="module-copy">
                    <span className="module-name">{module.name}</span>
                  </span>
                </a>
              ))}
          </nav>
        )}

        <nav className="nav-section" aria-label="Hệ thống và danh mục">
          <p className="nav-section-title">Hệ thống &amp; Danh mục</p>
          {workitModules
            .slice(7)
            .filter((module) => allowedModules.has(module.key))
            .map((module) => (
              <a
                key={module.key}
                href={module.route}
                onClick={() => setMobileMenuOpen(false)}
                className={`module-link ${activeModule === module.key ? "is-active" : ""}`}
              >
                <span className="module-icon">
                  <AppIcon name={module.icon} />
                </span>
                <span className="module-copy">
                  <span className="module-name">{module.name}</span>
                </span>
              </a>
            ))}
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="mobile-nav-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Mở danh mục điều hướng"
            >
              <AppIcon name="Menu" size={20} />
            </button>
            <button
              type="button"
              className="desktop-sidebar-toggle"
              onClick={toggleSidebar}
              title={sidebarCollapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"}
              aria-label={sidebarCollapsed ? "Mở thanh điều hướng" : "Thu gọn thanh điều hướng"}
            >
              <AppIcon name="Menu" size={17} />
            </button>
            <h1>Phú Hải Oil</h1>
          </div>
          <div className="topbar-actions">
            {userRole !== "warehouse" && (
              <button
                type="button"
                onClick={() => setActivityDrawerOpen(true)}
                title="Xem lịch sử hoạt động toàn hệ thống"
                aria-label="Xem lịch sử hoạt động"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: "1px solid var(--line, #e5dfd5)",
                  background: "var(--surface, #fff)",
                  color: "#18181B",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                <AppIcon name="History" size={14} />
                <span className="topbar-user-label">Hoạt động</span>
              </button>
            )}
            {currentUser && (
              <span className="topbar-user-label" style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
                {currentUser.fullName || currentUser.username} ({roleMeta.label})
              </span>
            )}
            <span
              className="avatar"
              title={currentUser ? `${currentUser.fullName} (${currentUser.username} — ${roleMeta.label})` : "Quản trị Xưởng"}
            >
              {roleMeta.initials}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất khỏi hệ thống"
              className="btn-logout"
              style={{ cursor: "pointer" }}
            >
              <AppIcon name="LogOut" size={13} />
              Đăng xuất
            </button>
          </div>
        </header>
        {isModuleAllowed ? (
          children
        ) : (
          <div className="workspace">
            <div className="panel" style={{ padding: 32, textAlign: "center", maxWidth: 520, margin: "48px auto" }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#b91c1c", marginBottom: 8 }}>
                Không có quyền truy cập phân hệ này
              </div>
              <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55 }}>
                Tài khoản <strong>{currentUser?.username}</strong> ({roleMeta.label}) không được cấp quyền truy cập khu vực này. Vui lòng liên hệ Quản trị Hệ thống (Admin) nếu cần thay đổi phân quyền.
              </p>
              <a href="/dashboard" className="button primary">
                Quay về Trang chủ
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Global Activity Log Slide-over Drawer */}
      {activityDrawerOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(24, 24, 27, 0.35)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "flex-end"
          }}
          onClick={() => setActivityDrawerOpen(false)}
        >
          <div
            style={{
              width: "min(400px, 100vw)",
              height: "100%",
              background: "#FFFFFF",
              boxShadow: "-8px 0 30px rgba(0,0,0,0.12)",
              display: "flex",
              flexDirection: "column"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid var(--line, #eae4da)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AppIcon name="History" size={18} />
                <span style={{ fontSize: 15, fontWeight: 700, color: "#18181B" }}>
                  Hoạt Động Gần Đây
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivityDrawerOpen(false)}
                aria-label="Đóng"
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 18,
                  color: "#71717A",
                  padding: "2px 6px"
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "8px 20px 24px", overflowY: "auto", flex: 1 }}>
              <ActivityTimeline limit={25} title="" />
            </div>
            {(userRole === "admin" || userRole === "director") && (
              <div
                style={{
                  padding: "12px 20px",
                  borderTop: "1px solid var(--line, #eae4da)",
                  background: "var(--surface-2, #faf8f5)"
                }}
              >
                <a
                  href="/modules/system"
                  onClick={() => setActivityDrawerOpen(false)}
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "var(--brand, #9A7B4F)",
                    textDecoration: "none"
                  }}
                >
                  Xem toàn bộ Nhật ký Hệ thống (Audit Log) →
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Thumb Zone) */}
      <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh trên di động">
        <a
          href="/dashboard"
          className={`mobile-bottom-nav-item ${activeModule === "dashboard" ? "is-active" : ""}`}
        >
          <AppIcon name="LayoutGrid" size={18} />
          <span>Trang chủ</span>
        </a>
        {allowedModules.has("purchasing") && (
          <a
            href="/modules/purchasing"
            className={`mobile-bottom-nav-item ${activeModule === "purchasing" ? "is-active" : ""}`}
          >
            <AppIcon name="ShoppingCart" size={18} />
            <span>Thu mua</span>
          </a>
        )}
        {allowedModules.has("inventory") && (
          <a
            href="/modules/inventory"
            className={`mobile-bottom-nav-item ${activeModule === "inventory" ? "is-active" : ""}`}
          >
            <AppIcon name="Warehouse" size={18} />
            <span>Kho / Ép</span>
          </a>
        )}
        {allowedModules.has("cash") ? (
          <a
            href="/modules/cash"
            className={`mobile-bottom-nav-item ${activeModule === "cash" ? "is-active" : ""}`}
          >
            <AppIcon name="Wallet" size={18} />
            <span>Thu chi</span>
          </a>
        ) : (
          <a
            href="/modules/master-data"
            className={`mobile-bottom-nav-item ${activeModule === "masterData" ? "is-active" : ""}`}
          >
            <AppIcon name="Database" size={18} />
            <span>Danh mục</span>
          </a>
        )}
        <button
          type="button"
          className="mobile-bottom-nav-item"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Mở toàn bộ danh mục"
        >
          <AppIcon name="Menu" size={18} />
          <span>Thêm</span>
        </button>
      </nav>
    </div>
  );
}
