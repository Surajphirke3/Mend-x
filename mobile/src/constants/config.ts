import Constants from "expo-constants";
import { Platform } from "react-native";

const env = process.env as { EXPO_PUBLIC_API_URL?: string };
const IS_DEV = typeof __DEV__ !== "undefined" ? __DEV__ : process.env.NODE_ENV !== "production";

function isLocalOrPlaceholderUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes("localhost") ||
    lower.includes("127.0.0.1") ||
    lower.includes("10.0.2.2") ||
    lower.includes("your-mendx-domain") ||
    lower.includes("your-backend") ||
    lower.includes("example.com")
  );
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

function resolveApiConfig(): {
  baseUrl: string;
  isProductionConfigured: boolean;
  warning: string | null;
} {
  const explicitRaw =
    env.EXPO_PUBLIC_API_URL?.trim() ||
    (Constants.expoConfig?.extra?.apiUrl as string | undefined)?.trim() ||
    "";
  const explicit = explicitRaw ? normalizeUrl(explicitRaw) : "";

  // Explicit non-localhost, non-placeholder URL always wins (required for production Android builds)
  if (explicit && !isLocalOrPlaceholderUrl(explicit)) {
    return {
      baseUrl: explicit,
      isProductionConfigured: true,
      warning: null,
    };
  }

  // Production build guard: never silently fall back to localhost, placeholder, or developer LAN IP
  if (!IS_DEV) {
    return {
      baseUrl: "",
      isProductionConfigured: false,
      warning:
        "Production API URL (EXPO_PUBLIC_API_URL) is missing, points to localhost, or still contains a placeholder. Set your deployed HTTPS backend URL via EAS environment variables before building.",
    };
  }

  // Development mode: auto-detect Metro host IP for physical devices on the same LAN
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as Record<string, any>)?.manifest2?.extra?.expoGo?.debuggerHost ??
    (Constants as Record<string, any>)?.manifest?.debuggerHost;

  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return {
        baseUrl: `http://${host}:8000`,
        isProductionConfigured: false,
        warning: null,
      };
    }
  }

  // Android emulator loopback alias in dev mode
  if (Platform.OS === "android") {
    return {
      baseUrl: "http://10.0.2.2:8000",
      isProductionConfigured: false,
      warning: null,
    };
  }

  return {
    baseUrl: explicit || "http://localhost:8000",
    isProductionConfigured: false,
    warning: null,
  };
}

const resolved = resolveApiConfig();

export const API_BASE_URL = resolved.baseUrl;
export const IS_PRODUCTION_API_CONFIGURED = resolved.isProductionConfigured;
export const API_CONFIG_WARNING = resolved.warning;
export const APP_NAME = "MEND-X";
export const APP_TAGLINE = "From Failure to Function";
