import { Platform } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as FileSystem from "expo-file-system";

export type DeviceHardwareTier = "standard" | "lower_end" | "unsupported_runtime";
export type InferenceExecutionMode = "online_backend" | "on_device_cpu" | "on_device_gpu";

export interface DeviceCapabilityProfile {
  platform: string;
  osVersion: string;
  isExpoGo: boolean;
  nativeRuntimeLinked: boolean;
  freeStorageMb: number | null;
  tier: DeviceHardwareTier;
  canRunOfflineNative: boolean;
  recommendedMode: InferenceExecutionMode;
  preferGpuDelegate: boolean;
  recommendedImageQuality: number;
  maxImageEdgePx: number;
  fallbackReason: string | null;
}

// Minimum free storage required before attempting a quantized ~400-550MB SmolVLM2 GGUF + mmproj download
export const MIN_OFFLINE_STORAGE_MB = 1200;

/**
 * Inspect device environment and storage to choose safe, hardware-aware APEX execution settings.
 * Never assumes GPU acceleration or native C++ inference is present on lower-end Android or Expo Go.
 */
export async function detectDeviceCapabilities(): Promise<DeviceCapabilityProfile> {
  const platform = Platform.OS;
  const osVersion = String(Platform.Version ?? "unknown");
  const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

  // Custom native runtime (e.g. llama.rn via Expo Prebuild / Dev Client) is not bundled in Expo Go or Web
  const nativeRuntimeLinked = false;

  let freeStorageMb: number | null = null;
  if (platform !== "web") {
    try {
      const freeBytes = await FileSystem.getFreeDiskStorageAsync();
      freeStorageMb = Math.round(freeBytes / (1024 * 1024));
    } catch {
      freeStorageMb = null;
    }
  }

  // Conservative Android API-level check for older/lower-end devices (Android 10 / API 29 or below)
  const androidApiLevel = platform === "android" ? Number(Platform.Version) : null;
  const isOlderAndroid = androidApiLevel !== null && !Number.isNaN(androidApiLevel) && androidApiLevel <= 29;
  const isLowStorage = freeStorageMb !== null && freeStorageMb < MIN_OFFLINE_STORAGE_MB;

  let tier: DeviceHardwareTier = "standard";
  let fallbackReason: string | null = null;

  if (platform === "web") {
    tier = "unsupported_runtime";
    fallbackReason = "On-device native inference is not available in web browsers; using online APEX backend.";
  } else if (isExpoGo) {
    tier = "unsupported_runtime";
    fallbackReason =
      "Running in Expo Go (managed runtime). On-device APEX requires an Expo Dev Client / Prebuild with native C++ runtime (llama.rn). Online APEX backend is active.";
  } else if (!nativeRuntimeLinked) {
    tier = isOlderAndroid || isLowStorage ? "lower_end" : "standard";
    fallbackReason =
      "Native on-device inference module (llama.rn) is not linked in this build. Using online APEX backend safely.";
  } else if (isLowStorage) {
    tier = "lower_end";
    fallbackReason = `Insufficient free storage (${freeStorageMb} MB available, ${MIN_OFFLINE_STORAGE_MB} MB required). Falling back to online APEX backend.`;
  } else if (isOlderAndroid) {
    tier = "lower_end";
    fallbackReason = "Older Android API detected; CPU-only mode or online APEX fallback recommended to avoid GPU delegate crashes.";
  }

  return {
    platform,
    osVersion,
    isExpoGo,
    nativeRuntimeLinked,
    freeStorageMb,
    tier,
    canRunOfflineNative: false,
    recommendedMode: "online_backend",
    preferGpuDelegate: false,
    recommendedImageQuality: tier === "lower_end" ? 0.65 : 0.72,
    maxImageEdgePx: tier === "lower_end" ? 640 : 1024,
    fallbackReason,
  };
}
