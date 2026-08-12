import { useEffect, useRef } from "react";

type TurnstileWidgetId = string;

type TurnstileRenderOptions = {
  sitekey: string;
  action?: string;
  theme?: "light" | "dark" | "auto";
  callback: (token: string) => void;
  "error-callback": () => void;
  "expired-callback": () => void;
  "timeout-callback": () => void;
};

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions,
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileWidgetProps = {
  siteKey: string;
  resetKey: number;
  onTokenChange: (token: string) => void;
  onError: (message: string) => void;
};

const SCRIPT_ID = "cloudflare-turnstile-script";
const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const script = existingScript ?? document.createElement("script");

    const handleLoad = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      scriptPromise = null;
      script.remove();
      reject(new Error("Turnstile API를 불러오지 못했습니다."));
    };
    const handleError = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("Turnstile API를 불러오지 못했습니다."));
    };

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });

    if (!existingScript) {
      script.id = SCRIPT_ID;
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

  return scriptPromise;
}

export default function TurnstileWidget({
  siteKey,
  resetKey,
  onTokenChange,
  onError,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
    onErrorRef.current = onError;
  }, [onError, onTokenChange]);

  useEffect(() => {
    if (!siteKey) {
      onErrorRef.current("Turnstile 사이트 키가 설정되지 않았습니다.");
      return;
    }

    let cancelled = false;

    void loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;

        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action: "signup",
          theme: "auto",
          callback: (token) => {
            onErrorRef.current("");
            onTokenChangeRef.current(token);
          },
          "error-callback": () => {
            onTokenChangeRef.current("");
            onErrorRef.current("자동 가입 방지 확인에 실패했습니다. 다시 시도해 주세요.");
          },
          "expired-callback": () => {
            onTokenChangeRef.current("");
            onErrorRef.current("자동 가입 방지 확인이 만료되었습니다. 다시 확인해 주세요.");
          },
          "timeout-callback": () => {
            onTokenChangeRef.current("");
            onErrorRef.current("자동 가입 방지 확인 시간이 초과되었습니다. 다시 시도해 주세요.");
          },
        });
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        onErrorRef.current(
          caught instanceof Error
            ? caught.message
            : "Turnstile API를 불러오지 못했습니다.",
        );
      });

    return () => {
      cancelled = true;
      const widgetId = widgetIdRef.current;
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
      widgetIdRef.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetKey === 0) return;
    const widgetId = widgetIdRef.current;
    if (widgetId && window.turnstile) {
      window.turnstile.reset(widgetId);
    }
  }, [resetKey]);

  return <div className="auth-turnstile" ref={containerRef} />;
}
