import React, { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  ArrowLeft,
  Wifi,
  WifiOff,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { ContextEngine } from "../context/ContextEngine";
import { PLATFORMS } from "../types/conversation";
import Settings from "./Settings";
import Transfer from "./Transfer";

type View = "home" | "settings" | "transfer";

export default function Popup() {
  const {
    status,
    contextPackage,
    error,
    currentPlatform,
    settings,
    setStatus,
    setContextPackage,
    setError,
    setCurrentPlatform,
    setMessageCount,
    setUsageInfo,
    loadSettingsFromStorage,
    reset,
  } = useStore();

  const [view, setView] = useState<View>("home");
  const [isDetecting, setIsDetecting] = useState(true);

  // Load settings and detect platform on mount
  useEffect(() => {
    const init = async () => {
      await loadSettingsFromStorage();

      await ensureContentScriptLoaded();

      await detectPlatform();

      setIsDetecting(false);
    };

    init();
  }, []);

  const detectPlatform = async () => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: "DETECT_PLATFORM",
      });
      if (response?.success && response.platform) {
        setCurrentPlatform(response.platform);
      } else {
        setCurrentPlatform(null);
      }
    } catch {
      setCurrentPlatform(null);
    }
  };

  const ensureContentScriptLoaded = async () => {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab?.id) return;

      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: "PING",
        });
      } catch {
        console.log("AI Bridge: Content script not detected, reloading tab...");

        await chrome.tabs.reload(tab.id);

        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExtract = async () => {
    if (!settings.groqApiKey) {
      setError("Please add your Groq API key in Settings first.");
      return;
    }

    setStatus("extracting");
    setError(null);

    try {
      // Extract messages from current tab
      const extractResponse = await chrome.runtime.sendMessage({
        type: "EXTRACT_FROM_CURRENT_TAB",
      });

      if (!extractResponse?.success || !extractResponse.messages?.length) {
        throw new Error(
          extractResponse?.error ||
            "No messages found. Make sure you have an active conversation open.",
        );
      }

      const messages = extractResponse.messages;
      setMessageCount(messages.length);

      // Get usage info
      const usageResponse = await chrome.runtime.sendMessage({
        type: "DETECT_USAGE_FROM_CURRENT_TAB",
      });
      if (usageResponse?.success && usageResponse.usage) {
        setUsageInfo(usageResponse.usage);
      }

      // Generate context package via Groq
      setStatus("generating");
      const engine = new ContextEngine(settings.groqApiKey, settings.groqModel);
      const contextPkg = await engine.generateContextPackage(messages);

      setContextPackage(contextPkg);
      setStatus("ready");
      setView("transfer");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setStatus("error");
    }
  };

  const platformInfo = PLATFORMS.find((p) => p.id === currentPlatform);

  // Loading state
  if (isDetecting) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
          <p className="text-xs text-slate-400">Detecting platform...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[600px] overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-slate-700/40 shrink-0">
        <div className="flex items-center gap-2">
          {view !== "home" && (
            <button
              onClick={() => setView("home")}
              className="text-slate-400 hover:text-white transition-colors mr-1"
            >
              <ArrowLeft size={15} />
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
              <Sparkles size={11} className="text-white" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">
              AI Bridge
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Platform badge */}
          {view === "home" && currentPlatform && platformInfo && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800/80 border border-slate-700/40">
              <span className="text-xs">{platformInfo.icon}</span>
              <span className="text-xs text-slate-300">
                {platformInfo.name}
              </span>
              <Wifi size={10} className="text-emerald-400" />
            </div>
          )}
          {view === "home" && !currentPlatform && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800/60 border border-slate-700/30">
              <WifiOff size={10} className="text-slate-500" />
              <span className="text-xs text-slate-500">No AI detected</span>
            </div>
          )}
          <button
            onClick={() => setView(view === "settings" ? "home" : "settings")}
            className={`p-1.5 rounded-lg transition-colors ${
              view === "settings"
                ? "bg-violet-500/20 text-violet-400"
                : "text-slate-400 hover:text-white hover:bg-slate-700/50"
            }`}
          >
            <SettingsIcon size={14} />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin min-h-0">
        {view === "settings" && <Settings />}

        {view === "transfer" && contextPackage && (
          <Transfer onTransferStart={() => {}} />
        )}

        {view === "home" && (
          <div className="space-y-4 animate-fade-in">
            {/* Supported platforms */}
            <div className="glass-card p-3">
              <p className="text-xs text-slate-400 mb-2.5 font-medium">
                Supported Platforms
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {PLATFORMS.map((p) => (
                  <div
                    key={p.id}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all
                      ${
                        currentPlatform === p.id
                          ? "bg-violet-500/20 border border-violet-500/40"
                          : "bg-slate-800/40 border border-slate-700/20"
                      }`}
                  >
                    <span className="text-base">{p.icon}</span>
                    <span className="text-[10px] text-slate-400 truncate w-full text-center">
                      {p.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                <div className="flex items-start gap-2">
                  <AlertCircle
                    size={13}
                    className="text-red-400 shrink-0 mt-0.5"
                  />
                  <p className="text-xs text-red-300 leading-relaxed">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* No platform warning */}
            {!currentPlatform && !error && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <p className="text-xs text-amber-300 leading-relaxed">
                  Navigate to ChatGPT, Claude, Gemini, Perplexity, or Grok and
                  open a conversation to get started.
                </p>
              </div>
            )}

            {/* No API key warning */}
            {!settings.groqApiKey && (
              <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl">
                <p className="text-xs text-violet-300 leading-relaxed">
                  Add your{" "}
                  <button
                    onClick={() => setView("settings")}
                    className="underline hover:text-violet-200 transition-colors"
                  >
                    Groq API key in Settings
                  </button>{" "}
                  to enable context extraction.
                </p>
              </div>
            )}

            {/* Main CTA */}
            <button
              onClick={handleExtract}
              disabled={
                !currentPlatform ||
                !settings.groqApiKey ||
                status === "extracting" ||
                status === "generating"
              }
              className="w-full btn-primary py-3 flex items-center justify-center gap-2.5
                text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {status === "extracting" ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  Extracting conversation...
                </>
              ) : status === "generating" ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  Analyzing with Groq AI...
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  Extract & Transfer Context
                </>
              )}
            </button>

            {/* Return to transfer if context exists */}
            {contextPackage && status === "ready" && (
              <button
                onClick={() => setView("transfer")}
                className="w-full btn-secondary py-2.5 text-xs flex items-center justify-center gap-2"
              >
                View last context package
              </button>
            )}

            {/* How it works */}
            <div className="glass-card p-3 space-y-2">
              <p className="text-xs font-medium text-slate-400">How it works</p>
              {[
                "Open a conversation on any supported AI",
                "Click Extract & Transfer Context",
                "AI Bridge analyzes your conversation via Groq",
                "Choose your target platform — context transfers automatically",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[9px] text-violet-400 font-bold">
                      {i + 1}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
