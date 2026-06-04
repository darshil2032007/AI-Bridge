import { AppSettings, DEFAULT_SETTINGS } from "../types/context";

const SETTINGS_KEY = "ai_bridge_settings";

/**
 * Save settings to Chrome's local storage
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [SETTINGS_KEY]: settings }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}

/**
 * Load settings from Chrome's local storage
 * Returns defaults if no settings found
 */
export async function loadSettings(): Promise<AppSettings> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([SETTINGS_KEY], (result: Record<string, any>) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        const stored = result[SETTINGS_KEY];
        resolve(stored ? { ...DEFAULT_SETTINGS, ...stored } : DEFAULT_SETTINGS);
      }
    });
  });
}

/**
 * Clear all stored settings
 */
export async function clearSettings(): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.remove([SETTINGS_KEY], () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}
