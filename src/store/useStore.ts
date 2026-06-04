import { create } from "zustand";
import { ContextPackage, TransferState, AppSettings, DEFAULT_SETTINGS } from "../types/context";
import { UsageInfo } from "../types/conversation";
import { loadSettings, saveSettings } from "../utils/storage";

interface Store extends TransferState {
  settings: AppSettings;

  // Actions
  setStatus: (status: TransferState["status"]) => void;
  setContextPackage: (pkg: ContextPackage | null) => void;
  setError: (error: string | null) => void;
  setCurrentPlatform: (platform: string | null) => void;
  setMessageCount: (count: number) => void;
  setUsageInfo: (info: UsageInfo | null) => void;
  setSettings: (settings: Partial<AppSettings>) => void;
  loadSettingsFromStorage: () => Promise<void>;
  saveSettingsToStorage: () => Promise<void>;
  reset: () => void;
}

const initialState: TransferState = {
  status: "idle",
  contextPackage: null,
  error: null,
  currentPlatform: null,
  messageCount: 0,
  usageInfo: null,
};

export const useStore = create<Store>((set, get) => ({
  ...initialState,
  settings: DEFAULT_SETTINGS,

  setStatus: (status) => set({ status }),
  setContextPackage: (contextPackage) => set({ contextPackage }),
  setError: (error) => set({ error }),
  setCurrentPlatform: (currentPlatform) => set({ currentPlatform }),
  setMessageCount: (messageCount) => set({ messageCount }),
  setUsageInfo: (info) =>
    set({
      usageInfo: info
        ? {
            usagePercentage: info.usagePercentage ?? 0,
            warningMessage: info.warningMessage,
          }
        : null,
    }),
  setSettings: (partial) =>
    set((state) => ({ settings: { ...state.settings, ...partial } })),

  loadSettingsFromStorage: async () => {
    try {
      const settings = await loadSettings();
      set({ settings });
    } catch (err) {
      console.error("Failed to load settings:", err);
    }
  },

  saveSettingsToStorage: async () => {
    try {
      const { settings } = get();
      await saveSettings(settings);
    } catch (err) {
      console.error("Failed to save settings:", err);
    }
  },

  reset: () => set(initialState),
}));
