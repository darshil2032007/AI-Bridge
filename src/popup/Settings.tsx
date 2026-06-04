import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Save, CheckCircle, AlertCircle, ExternalLink, Cpu } from "lucide-react";
import { useStore } from "../store/useStore";
import { testGroqApiKey, isValidGroqKey } from "../utils/groq";

const GROQ_MODELS = [
  { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B (Recommended)" },
  { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B (Faster)" },
  { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
];

export default function Settings() {
  const { settings, setSettings, saveSettingsToStorage } = useStore();
  const [showKey, setShowKey] = useState(false);
  const [keyInput, setKeyInput] = useState(settings.groqApiKey);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [testStatus, setTestStatus] = useState<"idle" | "valid" | "invalid" | "error">("idle");

  useEffect(() => {
    setKeyInput(settings.groqApiKey);
  }, [settings.groqApiKey]);

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      setSettings({ groqApiKey: keyInput });
      await saveSettingsToStorage();
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2500);
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  const handleTestKey = async () => {
    if (!keyInput) return;
    setTesting(true);
    setTestStatus("idle");
    try {
      const valid = await testGroqApiKey(keyInput);
      setTestStatus(valid ? "valid" : "invalid");
    } catch {
      setTestStatus("error");
    } finally {
      setTesting(false);
    }
  };

  const keyIsFormatValid = keyInput ? isValidGroqKey(keyInput) : true;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-white tracking-tight">Settings</h2>
        <p className="text-xs text-slate-400 mt-0.5">Configure your AI Bridge preferences</p>
      </div>

      {/* Groq API Key */}
      <div className="glass-card p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Cpu size={14} className="text-violet-400" />
          <span className="text-sm font-medium text-white">Groq API Key</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Required to analyze conversations and generate context packages.
          Your key is stored locally and never sent to our servers.
        </p>

        {/* Input */}
        <div className="relative">
          <input
            type={showKey ? "text" : "password"}
            value={keyInput}
            onChange={(e) => {
              setKeyInput(e.target.value);
              setTestStatus("idle");
            }}
            placeholder="gsk_..."
            className={`w-full bg-slate-800/60 border rounded-lg px-3 py-2.5 pr-10 text-sm text-white 
              placeholder:text-slate-500 outline-none transition-all
              ${!keyIsFormatValid ? "border-red-500/60 focus:border-red-400" : "border-slate-600/50 focus:border-violet-500/70"}`}
          />
          <button
            onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>

        {!keyIsFormatValid && (
          <p className="text-xs text-red-400 flex items-center gap-1">
            <AlertCircle size={11} /> API key should start with "gsk_"
          </p>
        )}

        {/* Test status */}
        {testStatus === "valid" && (
          <p className="text-xs text-emerald-400 flex items-center gap-1">
            <CheckCircle size={11} /> API key is valid!
          </p>
        )}
        {testStatus === "invalid" && (
          <p className="text-xs text-red-400 flex items-center gap-1">
            <AlertCircle size={11} /> Invalid API key
          </p>
        )}
        {testStatus === "error" && (
          <p className="text-xs text-amber-400 flex items-center gap-1">
            <AlertCircle size={11} /> Could not verify (network issue)
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleTestKey}
            disabled={!keyInput || testing || !keyIsFormatValid}
            className="flex-1 btn-secondary text-xs py-2 disabled:opacity-40"
          >
            {testing ? "Testing..." : "Test Key"}
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !keyIsFormatValid}
            className="flex-1 btn-primary text-xs py-2 disabled:opacity-40 flex items-center justify-center gap-1.5"
          >
            {saving ? (
              "Saving..."
            ) : saveStatus === "saved" ? (
              <>
                <CheckCircle size={12} /> Saved!
              </>
            ) : (
              <>
                <Save size={12} /> Save
              </>
            )}
          </button>
        </div>

        <a
          href="https://console.groq.com/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors"
        >
          <ExternalLink size={11} />
          Get a free Groq API key
        </a>
      </div>

      {/* Model Selection */}
      <div className="glass-card p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Cpu size={14} className="text-violet-400" />
          <span className="text-sm font-medium text-white">Analysis Model</span>
        </div>
        <div className="space-y-2">
          {GROQ_MODELS.map((model) => (
            <label
              key={model.id}
              className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all
                ${settings.groqModel === model.id
                  ? "bg-violet-500/20 border border-violet-500/40"
                  : "bg-slate-800/40 border border-slate-700/30 hover:border-slate-600/50"
                }`}
            >
              <input
                type="radio"
                name="model"
                value={model.id}
                checked={settings.groqModel === model.id}
                onChange={() => {
                  setSettings({ groqModel: model.id });
                }}
                className="accent-violet-500"
              />
              <span className="text-xs text-slate-200">{model.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Save model preference */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
      >
        <Save size={14} />
        {saving ? "Saving..." : "Save All Settings"}
      </button>
    </div>
  );
}
