import { getAccessToken, supabase } from "./supabase";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export interface GlobalErrorEvent {
  id: string;
  status: number;
  title: string;
  message: string;
  timestamp: number;
}

type ErrorListener = (event: GlobalErrorEvent) => void;
const errorListeners = new Set<ErrorListener>();
let lastRedirectAt = 0;
let lastEmitKey = "";
let lastEmitAt = 0;

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function subscribeGlobalErrors(listener: ErrorListener): () => void {
  errorListeners.add(listener);
  return () => errorListeners.delete(listener);
}

export function emitGlobalError(status: number, message: string, title?: string) {
  const now = Date.now();
  const dedupKey = `${status}:${message}`;
  if (dedupKey === lastEmitKey && now - lastEmitAt < 2500) {
    return;
  }
  lastEmitKey = dedupKey;
  lastEmitAt = now;

  const resolvedTitle =
    title ||
    (status === 401
      ? "Phiên đăng nhập đã hết hạn"
      : status === 403
        ? "Không có quyền truy cập"
        : status === 429
          ? "Thao tác quá nhanh"
          : status >= 500
            ? "Lỗi máy chủ"
            : status === 0
              ? "Mất kết nối mạng"
              : "Lỗi nghiệp vụ");

  const ev: GlobalErrorEvent = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    status,
    title: resolvedTitle,
    message,
    timestamp: now
  };
  errorListeners.forEach((fn) => fn(ev));
}

export function translateHttpError(status: number, rawMessage?: string): string {
  const msg = (rawMessage || "").trim();
  if (status === 401 || /invalid or expired token|missing bearer token/i.test(msg)) {
    return "Phiên đăng nhập đã hết hạn. Đang chuyển về trang đăng nhập...";
  }
  if (status === 403) {
    return msg && !/^forbidden$/i.test(msg) ? msg : "Tài khoản của bạn không có quyền thực hiện thao tác này.";
  }
  if (status === 404) {
    return msg && !/^not found$/i.test(msg) ? msg : "Không tìm thấy dữ liệu hoặc chứng từ yêu cầu.";
  }
  if (status === 429) {
    return "Bạn thao tác quá nhanh. Vui lòng chờ vài giây rồi thử lại.";
  }
  if (status >= 500) {
    return "Hệ thống máy chủ đang bận hoặc gặp sự cố tạm thời. Vui lòng thử lại sau.";
  }
  if (status === 0) {
    return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng.";
  }
  return msg || `Yêu cầu thất bại (Mã lỗi ${status}).`;
}

export function handleUnauthorizedGlobal() {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - lastRedirectAt < 3000) return;
  lastRedirectAt = now;

  emitGlobalError(401, translateHttpError(401));
  if (window.location.pathname !== "/login" && window.location.pathname !== "/login/") {
    void supabase.auth.signOut().finally(() => {
      window.location.replace("/login/?expired=1");
    });
  }
}

async function buildHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const token = await getAccessToken();
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  };
}

async function parseOrThrow<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  const errorBody = await response.json().catch(() => null);
  const rawMessage = errorBody?.message || errorBody?.error || "";
  const friendly = translateHttpError(response.status, rawMessage);

  if (response.status === 401) {
    handleUnauthorizedGlobal();
  } else {
    emitGlobalError(response.status, friendly);
  }

  throw new ApiError(response.status, friendly, errorBody?.code);
}

async function safeRequest<T>(path: string, init: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, init);
    return await parseOrThrow<T>(response);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const msg = translateHttpError(0);
    emitGlobalError(0, msg);
    throw new ApiError(0, msg, "NETWORK_ERROR");
  }
}

export async function fetchApi<T>(path: string): Promise<T> {
  return safeRequest<T>(path, {
    headers: await buildHeaders()
  });
}

export async function postApi<T>(path: string, body: unknown): Promise<T> {
  return safeRequest<T>(path, {
    method: "POST",
    headers: await buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body)
  });
}

export async function patchApi<T>(path: string, body: unknown): Promise<T> {
  return safeRequest<T>(path, {
    method: "PATCH",
    headers: await buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body)
  });
}

export async function putApi<T>(path: string, body: unknown): Promise<T> {
  return safeRequest<T>(path, {
    method: "PUT",
    headers: await buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body)
  });
}

export async function deleteApi<T>(path: string): Promise<T> {
  return safeRequest<T>(path, {
    method: "DELETE",
    headers: await buildHeaders()
  });
}
