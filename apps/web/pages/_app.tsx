import type { AppProps } from "next/app";
import Head from "next/head";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getAccessToken, supabase } from "../lib/supabase";
import { handleUnauthorizedGlobal } from "../lib/api";
import { GlobalExceptionHandler } from "../components/global-exception-handler";
import "../styles/globals.css";

const API_ORIGIN_PREFIX = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

function installAuthFetchInterceptor() {
  if (typeof window === "undefined") return;
  const win = window as unknown as { __dauduaFetchPatched?: boolean };
  if (win.__dauduaFetchPatched) return;
  win.__dauduaFetchPatched = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    if (urlStr.startsWith(API_ORIGIN_PREFIX) || urlStr.includes("localhost:4000/api")) {
      const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
      if (!headers.has("Authorization")) {
        const token = await getAccessToken();
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
      }
      const response = await originalFetch(input, { ...init, headers });
      if (response.status === 401 && !urlStr.includes("/auth/login")) {
        handleUnauthorizedGlobal();
      }
      return response;
    }

    return originalFetch(input, init);
  };
}

if (typeof window !== "undefined") {
  installAuthFetchInterceptor();
}

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const isLoginPage = router.pathname === "/login";
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    installAuthFetchInterceptor();

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session && !isLoginPage) {
        void router.replace("/login");
      } else {
        setSessionReady(true);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && router.pathname !== "/login") {
        setSessionReady(false);
        void router.replace("/login");
      } else if (session) {
        setSessionReady(true);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router, isLoginPage]);

  if (!isLoginPage && !sessionReady) {
    return null;
  }

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
      </Head>
      <GlobalExceptionHandler>
        <Component {...pageProps} />
      </GlobalExceptionHandler>
    </>
  );
}
