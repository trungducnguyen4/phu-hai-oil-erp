import React, { useEffect, useState } from "react";
import { fetchApi } from "../lib/api";

export interface ActivityLogEntry {
  id: string;
  action: string;
  entityType?: string;
  entityName?: string;
  entityId?: string;
  entityLabel?: string;
  summary?: string;
  changes?: Record<string, { before: unknown; after: unknown }> | null;
  createdAt: string;
  actor: {
    id: string | null;
    username: string;
    fullName: string;
  };
}

interface ActivityTimelineProps {
  entityType?: string;
  entityId?: string;
  limit?: number;
  title?: string;
  refreshKey?: number;
  compact?: boolean;
}

const ACTION_LABELS: Record<string, string> = {
  CREATE: "đã tạo",
  UPDATE: "chỉnh sửa",
  DELETE: "đã xóa",
  PAY: "đã thanh toán",
  CONFIG: "cập nhật cấu hình",
  RESET: "đã reset dữ liệu",
  LOGIN: "đã đăng nhập"
};

function formatRelativeVi(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

function formatAbsoluteVi(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function ActivityTimeline({
  entityType,
  entityId,
  limit = 15,
  title = "Hoạt Động",
  refreshKey = 0,
  compact = false
}: ActivityTimelineProps) {
  const [items, setItems] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("pageSize", String(limit));
    if (entityType) params.set("entityType", entityType);
    if (entityId) params.set("entityId", entityId);

    fetchApi<{ items: ActivityLogEntry[] }>(`/system/audit-logs?${params.toString()}`)
      .then((res) => {
        if (alive) setItems(Array.isArray(res?.items) ? res.items : []);
      })
      .catch(() => {
        if (alive) setItems([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [entityType, entityId, limit, refreshKey]);

  return (
    <div style={{ marginTop: compact ? 8 : 16 }}>
      {title && (
        <div
          style={{
            fontSize: compact ? 14 : 16,
            fontWeight: 600,
            color: "#18181B",
            marginBottom: 12
          }}
        >
          {title}
        </div>
      )}

      {loading ? (
        <div style={{ fontSize: 13, color: "#71717A", padding: "6px 0" }}>
          Đang tải hoạt động...
        </div>
      ) : items.length === 0 ? (
        <div style={{ fontSize: 13, color: "#71717A", padding: "6px 0" }}>
          Chưa có hoạt động nào được ghi nhận.
        </div>
      ) : (
        <div style={{ position: "relative", paddingLeft: 18 }}>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const hasChanges = item.changes && Object.keys(item.changes).length > 0;
            const isOpen = expandedId === item.id;
            const text =
              item.summary ||
              `${ACTION_LABELS[item.action] || item.action.toLowerCase()} ${item.entityLabel || item.entityName || ""}`;

            return (
              <div
                key={item.id}
                style={{
                  position: "relative",
                  paddingBottom: isLast ? 2 : 16
                }}
              >
                {/* Vertical connector line */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: -13,
                      top: 12,
                      bottom: -2,
                      width: 1,
                      background: "#D4D4D8"
                    }}
                  />
                )}

                {/* Dot marker */}
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: -15.5,
                    top: 6,
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: idx === 0 ? "var(--brand, #9A7B4F)" : "#18181B"
                  }}
                />

                <div
                  style={{
                    fontSize: 13.5,
                    lineHeight: 1.45,
                    color: "#52525B",
                    cursor: hasChanges ? "pointer" : "default"
                  }}
                  title={formatAbsoluteVi(item.createdAt)}
                  onClick={() => hasChanges && setExpandedId(isOpen ? null : item.id)}
                >
                  <strong style={{ color: "#18181B", fontWeight: 600 }}>
                    {item.actor?.fullName || "Hệ thống"}
                  </strong>{" "}
                  <span>{text}</span>{" "}
                  <span style={{ color: "#71717A" }}>
                    · {formatRelativeVi(item.createdAt)}
                  </span>
                </div>

                {hasChanges && isOpen && item.changes && (
                  <div
                    style={{
                      marginTop: 6,
                      padding: "8px 10px",
                      borderRadius: 6,
                      background: "var(--surface-2, #F7F4EE)",
                      border: "1px solid var(--line, #EAE4DA)",
                      fontSize: 12,
                      color: "#3F3F46"
                    }}
                  >
                    {Object.entries(item.changes).map(([k, v]) => (
                      <div key={k} style={{ marginBottom: 2 }}>
                        <span style={{ fontWeight: 600 }}>{k}:</span>{" "}
                        <span style={{ textDecoration: "line-through", color: "#9CA3AF" }}>
                          {String(v?.before ?? "—")}
                        </span>{" "}
                        → <span style={{ color: "#15803D", fontWeight: 600 }}>{String(v?.after ?? "—")}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
