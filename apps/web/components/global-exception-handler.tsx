import React, { useEffect, useState } from "react";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { ApiError, emitGlobalError, GlobalErrorEvent, subscribeGlobalErrors, translateHttpError } from "../lib/api";
import { Button } from "./ui/button";

interface BoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, BoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "Đã xảy ra lỗi không mong muốn trong quá trình hiển thị."
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[GlobalErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6">
          <div className="w-full max-w-md rounded-xl border border-solid border-border bg-card p-6 text-center shadow-lg">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="m-0 text-base font-bold text-foreground">Đã xảy ra sự cố hiển thị</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {this.state.errorMessage}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <Button
                type="button"
                variant="default"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Tải lại trang
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  window.location.href = "/dashboard/";
                }}
              >
                Về Trang chủ
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function GlobalExceptionHandler({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<GlobalErrorEvent[]>([]);

  useEffect(() => {
    const unsub = subscribeGlobalErrors((ev) => {
      setToasts((prev) => [ev, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== ev.id));
      }, 6000);
    });

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      if (reason instanceof ApiError) {
        // Already handled and emitted inside lib/api.ts
        return;
      }
      const msg = typeof reason?.message === "string" ? reason.message : "";
      if (/failed to fetch|load failed|networkerror/i.test(msg)) {
        emitGlobalError(0, translateHttpError(0));
      }
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      unsub();
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return (
    <AppErrorBoundary>
      {children}

      {toasts.length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed right-4 top-4 z-[10000] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-start gap-2.5 rounded-xl border border-solid border-red-200 bg-white p-3.5 shadow-xl"
            >
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-red-800">{t.title}</div>
                <div className="mt-0.5 text-xs leading-snug text-foreground">{t.message}</div>
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="shrink-0 cursor-pointer border-0 bg-transparent p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </AppErrorBoundary>
  );
}
