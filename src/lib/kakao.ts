import type { SharePayload } from "../types";
import { buildShareUrl } from "./shareCodec";

const KAKAO_SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.0/kakao.min.js";
const KAKAO_JS_KEY = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined;

interface KakaoShareApi {
  sendDefault: (template: {
    objectType: "text";
    text: string;
    link: { mobileWebUrl: string; webUrl: string };
  }) => void;
}

interface KakaoSdk {
  isInitialized: () => boolean;
  init: (key: string) => void;
  Share?: KakaoShareApi;
}

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

export type ShareMethod = "kakao" | "native" | "clipboard" | "url" | "cancelled";

export interface ShareResult {
  method: ShareMethod;
  url: string;
}

let kakaoSdkPromise: Promise<KakaoShareApi | null> | null = null;

function loadScript(): Promise<void> {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("브라우저에서만 카카오 공유를 사용할 수 있습니다."));
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[src="${KAKAO_SDK_URL}"]`,
  );
  if (existingScript) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = KAKAO_SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("카카오 SDK를 불러오지 못했습니다."));
    document.head.appendChild(script);
  });
}

async function getKakaoShareApi(): Promise<KakaoShareApi | null> {
  if (!KAKAO_JS_KEY || typeof window === "undefined") {
    return null;
  }

  if (!kakaoSdkPromise) {
    kakaoSdkPromise = (async () => {
      try {
        if (!window.Kakao) {
          await loadScript();
        }

        const kakao = window.Kakao;
        if (!kakao) {
          return null;
        }

        if (!kakao.isInitialized()) {
          kakao.init(KAKAO_JS_KEY);
        }

        return kakao.Share ?? null;
      } catch {
        return null;
      }
    })();
  }

  return kakaoSdkPromise;
}

export async function shareDocument(payload: SharePayload): Promise<ShareResult> {
  const url = buildShareUrl(payload);
  const kakaoShare = await getKakaoShareApi();

  if (kakaoShare) {
    try {
      kakaoShare.sendDefault({
        objectType: "text",
        text: `${payload.name}의 It'sMe 소개서를 확인해보세요.`,
        link: { mobileWebUrl: url, webUrl: url },
      });
      return { method: "kakao", url };
    } catch {
      // SDK 설정이 아직 완성되지 않은 경우 아래의 브라우저 공유로 이어갑니다.
    }
  }

  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({
        title: `About ${payload.name}`,
        text: "It'sMe 소개서를 확인해보세요.",
        url,
      });
      return { method: "native", url };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return { method: "cancelled", url };
      }
    }
  }

  if (typeof navigator !== "undefined" && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url);
      return { method: "clipboard", url };
    } catch {
      // 클립보드 권한이 없는 환경에서는 URL을 화면에 남깁니다.
    }
  }

  return { method: "url", url };
}

export async function copyShareLink(payload: SharePayload): Promise<ShareResult> {
  const url = buildShareUrl(payload);

  if (typeof navigator !== "undefined" && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url);
      return { method: "clipboard", url };
    } catch {
      // 클립보드 권한이 없는 환경에서는 URL을 화면에 남깁니다.
    }
  }

  return { method: "url", url };
}
