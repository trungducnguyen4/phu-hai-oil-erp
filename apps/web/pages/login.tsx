import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { AppIcon } from "../components/icons";
import { supabase } from "../lib/supabase";

const IS_DEV = process.env.NODE_ENV !== "production";
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState(IS_DEV ? "admin1" : "");
  const [password, setPassword] = useState(IS_DEV ? "admin123" : "");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Cloudflare Turnstile CAPTCHA state (active when NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured)
  const [captchaToken, setCaptchaToken] = useState<string>("");
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  // TOTP MFA (2FA) challenge state
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaVerifying, setMfaVerifying] = useState(false);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || mfaFactorId) return;
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // ignore cleanup error
        }
        turnstileWidgetIdRef.current = null;
      }
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "light",
        callback: (token: string) => setCaptchaToken(token),
        "expired-callback": () => setCaptchaToken(""),
        "error-callback": () => setCaptchaToken("")
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]');
      if (existing) {
        existing.addEventListener("load", mountWidget, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = mountWidget;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // ignore cleanup error
        }
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [mfaFactorId]);

  const resetCaptcha = () => {
    setCaptchaToken("");
    if (turnstileWidgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(turnstileWidgetIdRef.current);
      } catch {
        // ignore reset error
      }
    }
  };

  const quickAccounts = [
    { label: "Admin", username: "admin1", password: "admin123", badge: "AD" },
    { label: "Giám đốc", username: "giamdoc1", password: "giamdoc123", badge: "GĐ" },
    { label: "Kế toán", username: "ketoan1", password: "ketoan123", badge: "KT" },
    { label: "Thủ kho", username: "thukho1", password: "thukho123", badge: "TK" }
  ];

  const handleQuickLogin = async (u: string, p: string) => {
    if (isLoading || lockoutSeconds > 0) return;
    setUsername(u);
    setPassword(p);
    setError(null);
    setIsLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: `${u}@daudua.local`,
        password: p
      });
      if (authError || !data.session) {
        throw new Error(authError?.message || "Đăng nhập nhanh thất bại.");
      }
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đăng nhập nhanh thất bại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError("Vui lòng hoàn tất xác minh bảo mật CAPTCHA trước khi đăng nhập.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const normalized = username.trim().toLowerCase();
      const email = normalized.includes("@") ? normalized : `${normalized}@daudua.local`;

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: captchaToken ? { captchaToken } : undefined
      });

      if (authError || !data.session) {
        resetCaptcha();
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);

        // OWASP: Progressive exponential backoff after 3 failed attempts
        if (nextFails >= 3) {
          const delaySec = Math.min(30, Math.pow(2, nextFails - 2));
          setLockoutSeconds(delaySec);
        }

        // Handle Supabase 429 rate limit explicitly; otherwise return uniform generic error (prevent user enumeration)
        const status = (authError as { status?: number } | null)?.status;
        if (status === 429 || authError?.message?.toLowerCase().includes("rate limit")) {
          throw new Error("Bạn đã thử đăng nhập quá nhiều lần. Vui lòng chờ giây lát rồi thử lại.");
        }
        throw new Error("Tên đăng nhập hoặc mật khẩu không chính xác.");
      }

      // Check if TOTP MFA (AAL2) is enrolled for this account
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData && aalData.nextLevel === "aal2" && aalData.currentLevel !== "aal2") {
        const { data: factorsData } = await supabase.auth.mfa.listFactors();
        const verifiedTotp = factorsData?.totp?.find((f) => f.status === "verified");
        if (verifiedTotp) {
          setMfaFactorId(verifiedTotp.id);
          setMfaCode("");
          setFailedAttempts(0);
          setLockoutSeconds(0);
          return;
        }
      }

      setFailedAttempts(0);
      setLockoutSeconds(0);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Tên đăng nhập hoặc mật khẩu không chính xác.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaFactorId || mfaCode.trim().length < 6) {
      setError("Vui lòng nhập đủ 6 chữ số từ ứng dụng Authenticator.");
      return;
    }

    setError(null);
    setMfaVerifying(true);
    try {
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: mfaCode.trim()
      });
      if (verifyError) {
        throw new Error("Mã xác thực 2 lớp (OTP) không chính xác hoặc đã hết hạn.");
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Không thể xác thực mã 2 lớp.");
      setMfaCode("");
    } finally {
      setMfaVerifying(false);
    }
  };

  const handleCancelMfa = async () => {
    await supabase.auth.signOut();
    setMfaFactorId(null);
    setMfaCode("");
    setError(null);
  };

  return (
    <>
      <Head>
        <title>Đăng nhập | Phú Hải Oil — Hệ thống Quản trị Xưởng &amp; Giá thành</title>
      </Head>

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #141416 0%, #24201c 55%, #4a3726 100%)",
          padding: "20px"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "440px",
            background: "#ffffff",
            borderRadius: "16px",
            boxShadow: "0 24px 48px rgba(0, 0, 0, 0.42)",
            border: "1px solid rgba(212, 177, 142, 0.35)",
            padding: "36px 32px",
            boxSizing: "border-box"
          }}
        >
          {/* Logo & Brand Header */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "16px",
                background: "#18181b",
                border: "1.5px solid rgba(212, 177, 142, 0.65)",
                overflow: "hidden",
                display: "inline-block",
                boxShadow: "0 10px 24px rgba(0, 0, 0, 0.28)",
                marginBottom: "14px"
              }}
            >
              <img
                src="/phu-hai-oil-logo.jpg"
                alt="Phú Hải Oil"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
            <h1
              style={{
                margin: "0 0 6px",
                fontSize: "24px",
                fontWeight: 800,
                color: "#1c1917",
                letterSpacing: "-0.3px"
              }}
            >
              Phú Hải Oil
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: "14px",
                color: "#6b625a",
                fontWeight: 500
              }}
            >

            </p>
          </div>

          {/* Quick Credential Hint Box (Development Only — OWASP: never expose credentials in production) */}
          {IS_DEV && (
            <div
              style={{
                background: "#faf6f1",
                border: "1px solid #dfc7ae",
                borderRadius: "10px",
                padding: "12px 14px",
                marginBottom: "24px",
                fontSize: "13px",
                color: "#7d5a37"
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: "4px", display: "flex", alignItems: "center", gap: 6 }}>
                <AppIcon name="ShieldCheck" size={16} />
                Tài khoản quản trị xưởng (Môi trường Dev):
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span>Tên đăng nhập: <strong>admin1</strong></span>
                <span>Mật khẩu: <strong>admin123</strong></span>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "10px 14px",
                marginBottom: "20px",
                fontSize: "13px",
                color: "#991b1b",
                display: "flex",
                alignItems: "center",
                gap: 8
              }}
            >
              <AppIcon name="AlertCircle" size={16} />
              {error}
            </div>
          )}

          {/* MFA 2FA Step OR Login Form */}
          {mfaFactorId ? (
            <form onSubmit={handleVerifyMfa} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div
                style={{
                  background: "#faf6f1",
                  border: "1px solid #dfc7ae",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  fontSize: "13px",
                  color: "#7d5a37"
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                  <AppIcon name="ShieldCheck" size={16} />
                  Xác thực 2 lớp (TOTP Authenticator)
                </div>
                <div>Mở Google Authenticator hoặc Authy và nhập mã 6 chữ số để hoàn tất đăng nhập.</div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#334155",
                    marginBottom: "6px"
                  }}
                >
                  Mã xác thực 6 số (OTP)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  style={{
                    width: "100%",
                    height: "46px",
                    padding: "0 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "20px",
                    fontWeight: 700,
                    letterSpacing: "6px",
                    textAlign: "center",
                    fontVariantNumeric: "tabular-nums",
                    color: "#0f172a",
                    boxSizing: "border-box",
                    outline: "none"
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={mfaVerifying || mfaCode.length < 6}
                style={{
                  width: "100%",
                  height: "44px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #a67c52 0%, #7d5a37 100%)",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "15px",
                  fontWeight: 700,
                  cursor: mfaVerifying || mfaCode.length < 6 ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 14px rgba(125, 90, 55, 0.35)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px"
                }}
              >
                {mfaVerifying ? "Đang kiểm tra mã..." : "Xác nhận & Vào hệ thống"}
                <AppIcon name="ShieldCheck" size={18} />
              </button>

              <button
                type="button"
                onClick={handleCancelMfa}
                style={{
                  width: "100%",
                  height: "38px",
                  borderRadius: "8px",
                  background: "transparent",
                  border: "1px solid #cbd5e1",
                  color: "#475569",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Quay lại đăng nhập tài khoản khác
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#334155",
                    marginBottom: "6px"
                  }}
                >
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập..."
                  style={{
                    width: "100%",
                    height: "42px",
                    padding: "0 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "14px",
                    color: "#0f172a",
                    boxSizing: "border-box",
                    outline: "none"
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#334155",
                    marginBottom: "6px"
                  }}
                >
                  Mật khẩu
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  style={{
                    width: "100%",
                    height: "42px",
                    padding: "0 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "14px",
                    color: "#0f172a",
                    boxSizing: "border-box",
                    outline: "none"
                  }}
                />
              </div>

              {TURNSTILE_SITE_KEY && (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div ref={turnstileContainerRef} />
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || lockoutSeconds > 0}
                style={{
                  width: "100%",
                  height: "44px",
                  borderRadius: "8px",
                  background: lockoutSeconds > 0 ? "#94a3b8" : "linear-gradient(135deg, #a67c52 0%, #7d5a37 100%)",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "15px",
                  fontWeight: 700,
                  cursor: isLoading || lockoutSeconds > 0 ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 14px rgba(125, 90, 55, 0.35)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  marginTop: "6px"
                }}
              >
                {lockoutSeconds > 0
                  ? `Tạm khóa thử lại sau ${lockoutSeconds}s`
                  : isLoading
                    ? "Đang xác thực..."
                    : "Đăng nhập hệ thống"}
                <AppIcon name="ShieldCheck" size={18} />
              </button>

              {/* Quick Demo Account Switcher */}
              <div style={{ marginTop: "12px", paddingTop: "14px", borderTop: "1px dashed #e2e8f0" }}>
                <div style={{ fontSize: "11.5px", fontWeight: 600, color: "#64748b", textAlign: "center", marginBottom: "8px" }}>
                  Vào nhanh theo vai trò (Bản thử nghiệm)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {quickAccounts.map((acc) => (
                    <button
                      key={acc.username}
                      type="button"
                      disabled={isLoading || lockoutSeconds > 0}
                      onClick={() => handleQuickLogin(acc.username, acc.password)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "7px 10px",
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        background: "#fafaf9",
                        color: "#1c1917",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: isLoading ? "not-allowed" : "pointer",
                        textAlign: "left"
                      }}
                    >
                      <span
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "6px",
                          background: "#f5ebe0",
                          color: "#7d5a37",
                          fontSize: "10.5px",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0
                        }}
                      >
                        {acc.badge}
                      </span>
                      <span style={{ lineHeight: 1.2 }}>
                        <span style={{ display: "block" }}>{acc.label}</span>
                        <span style={{ display: "block", fontSize: "10.5px", color: "#78716c", fontWeight: 500 }}>
                          {acc.username}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* Footer note */}

        </div>
      </div>
    </>
  );
}
