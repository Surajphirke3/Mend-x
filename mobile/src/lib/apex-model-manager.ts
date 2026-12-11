import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";

const MODEL_META_KEY = "@mendx_apex_offline_model_v1";
const MODEL_DIR = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}apex-model/` : "";
const HEADROOM_BYTES = 250 * 1024 * 1024; // 250 MB safety headroom

export interface OfflineModelManifest {
  version: string;
  checkpoint_name: string;
  format: "gguf" | "litert";
  model_url: string;
  mmproj_url?: string;
  total_size_bytes: number;
  expected_size_bytes?: number;
}

export interface OfflineModelState {
  status: "not_configured" | "not_downloaded" | "downloading" | "installed" | "corrupted" | "error";
  version?: string;
  checkpointName: string;
  localModelPath?: string;
  localMmprojPath?: string;
  sizeBytes?: number;
  progress: number; // 0..1
  error?: string | null;
  manifestConfigured: boolean;
}

export function getConfiguredManifestUrl(): string | null {
  const url = (process.env.EXPO_PUBLIC_APEX_OFFLINE_MANIFEST_URL || "").trim();
  return url.length > 0 ? url : null;
}

/**
 * Verify whether a previously downloaded APEX mobile model is intact on persistent device storage.
 * Never re-downloads automatically on app open.
 */
export async function getOfflineModelState(): Promise<OfflineModelState> {
  const manifestUrl = getConfiguredManifestUrl();

  if (Platform.OS === "web" || !MODEL_DIR) {
    return {
      status: "not_configured",
      checkpointName: "MENDX_stable_finetuned",
      progress: 0,
      manifestConfigured: Boolean(manifestUrl),
      error: "Persistent mobile model storage is only available on native Android/iOS builds.",
    };
  }

  try {
    const raw = await AsyncStorage.getItem(MODEL_META_KEY);
    if (!raw) {
      return {
        status: manifestUrl ? "not_downloaded" : "not_configured",
        checkpointName: "MENDX_stable_finetuned",
        progress: 0,
        manifestConfigured: Boolean(manifestUrl),
      };
    }

    const saved = JSON.parse(raw) as {
      version: string;
      checkpointName: string;
      localModelPath: string;
      localMmprojPath?: string;
      expectedSizeBytes: number;
    };

    const modelInfo = await FileSystem.getInfoAsync(saved.localModelPath);
    if (!modelInfo.exists || (saved.expectedSizeBytes > 0 && (modelInfo.size ?? 0) < saved.expectedSizeBytes * 0.95)) {
      return {
        status: "corrupted",
        version: saved.version,
        checkpointName: saved.checkpointName,
        localModelPath: saved.localModelPath,
        progress: 0,
        manifestConfigured: Boolean(manifestUrl),
        error: "Stored model file was removed or is incomplete. Tap Retry Download or use online APEX.",
      };
    }

    if (saved.localMmprojPath) {
      const mmInfo = await FileSystem.getInfoAsync(saved.localMmprojPath);
      if (!mmInfo.exists) {
        return {
          status: "corrupted",
          version: saved.version,
          checkpointName: saved.checkpointName,
          progress: 0,
          manifestConfigured: Boolean(manifestUrl),
          error: "Vision projector (mmproj) asset is missing. Please re-download the bundle.",
        };
      }
    }

    return {
      status: "installed",
      version: saved.version,
      checkpointName: saved.checkpointName,
      localModelPath: saved.localModelPath,
      localMmprojPath: saved.localMmprojPath,
      sizeBytes: modelInfo.size ?? saved.expectedSizeBytes,
      progress: 1,
      manifestConfigured: Boolean(manifestUrl),
    };
  } catch (err) {
    return {
      status: "error",
      checkpointName: "MENDX_stable_finetuned",
      progress: 0,
      manifestConfigured: Boolean(manifestUrl),
      error: err instanceof Error ? err.message : "Failed to inspect local model storage.",
    };
  }
}

/**
 * One-time resumable download for a validated converted APEX mobile bundle (GGUF + mmproj).
 * Checks available disk space before starting and verifies file size after completion.
 */
export async function downloadOfflineModelOnce(
  onProgress?: (progress: number) => void
): Promise<OfflineModelState> {
  const manifestUrl = getConfiguredManifestUrl();
  if (!manifestUrl) {
    return {
      status: "not_configured",
      checkpointName: "MENDX_stable_finetuned",
      progress: 0,
      manifestConfigured: false,
      error: "No converted mobile APEX bundle URL is configured (EXPO_PUBLIC_APEX_OFFLINE_MANIFEST_URL). Online APEX remains active.",
    };
  }

  if (Platform.OS === "web" || !MODEL_DIR) {
    return {
      status: "not_configured",
      checkpointName: "MENDX_stable_finetuned",
      progress: 0,
      manifestConfigured: true,
      error: "File downloads are not supported on web.",
    };
  }

  const existing = await getOfflineModelState();
  if (existing.status === "installed") {
    onProgress?.(1);
    return existing;
  }

  try {
    const manifestRes = await fetch(manifestUrl);
    if (!manifestRes.ok) {
      throw new Error(`Failed to fetch model manifest (HTTP ${manifestRes.status}).`);
    }
    const manifest = (await manifestRes.json()) as OfflineModelManifest;
    if (!manifest.model_url || !manifest.total_size_bytes) {
      throw new Error("Invalid offline model manifest.");
    }

    const freeBytes = await FileSystem.getFreeDiskStorageAsync();
    if (freeBytes < manifest.total_size_bytes + HEADROOM_BYTES) {
      const needMb = Math.ceil((manifest.total_size_bytes + HEADROOM_BYTES) / (1024 * 1024));
      const freeMb = Math.floor(freeBytes / (1024 * 1024));
      throw new Error(`Not enough free storage (${freeMb} MB available, ${needMb} MB required).`);
    }

    await FileSystem.makeDirectoryAsync(MODEL_DIR, { intermediates: true });

    const modelDest = `${MODEL_DIR}apex-model.${manifest.format}`;
    const resumable = FileSystem.createDownloadResumable(
      manifest.model_url,
      modelDest,
      {},
      (dp) => {
        if (dp.totalBytesExpectedToWrite > 0) {
          const ratio = dp.totalBytesWritten / dp.totalBytesExpectedToWrite;
          onProgress?.(manifest.mmproj_url ? ratio * 0.75 : ratio);
        }
      }
    );

    const downloadResult = await resumable.downloadAsync();
    if (!downloadResult || downloadResult.status !== 200) {
      throw new Error("Model download was interrupted or rejected by the server.");
    }

    let mmprojDest: string | undefined;
    if (manifest.mmproj_url) {
      mmprojDest = `${MODEL_DIR}apex-mmproj.${manifest.format}`;
      const mmResumable = FileSystem.createDownloadResumable(
        manifest.mmproj_url,
        mmprojDest,
        {},
        (dp) => {
          if (dp.totalBytesExpectedToWrite > 0) {
            onProgress?.(0.75 + 0.25 * (dp.totalBytesWritten / dp.totalBytesExpectedToWrite));
          }
        }
      );
      const mmResult = await mmResumable.downloadAsync();
      if (!mmResult || mmResult.status !== 200) {
        throw new Error("Vision projector (mmproj) download was interrupted.");
      }
    }

    const info = await FileSystem.getInfoAsync(modelDest);
    if (!info.exists || (info.size ?? 0) === 0) {
      throw new Error("Downloaded model file failed integrity check.");
    }

    await AsyncStorage.setItem(
      MODEL_META_KEY,
      JSON.stringify({
        version: manifest.version,
        checkpointName: manifest.checkpoint_name || "MENDX_stable_finetuned",
        localModelPath: modelDest,
        localMmprojPath: mmprojDest,
        expectedSizeBytes: manifest.expected_size_bytes || info.size || 0,
      })
    );

    onProgress?.(1);
    return getOfflineModelState();
  } catch (err) {
    return {
      status: "error",
      checkpointName: "MENDX_stable_finetuned",
      progress: 0,
      manifestConfigured: true,
      error: err instanceof Error ? err.message : "Download failed. Tap Retry to try again.",
    };
  }
}

export async function removeOfflineModel(): Promise<void> {
  if (Platform.OS !== "web" && MODEL_DIR) {
    try {
      await FileSystem.deleteAsync(MODEL_DIR, { idempotent: true });
    } catch {
      // ignore cleanup error
    }
  }
  await AsyncStorage.removeItem(MODEL_META_KEY);
}
