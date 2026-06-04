import React, { useState } from "react";
import {
  ArrowRight,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Zap,
  AlertTriangle,
  MessageSquare,
  Target,
  ListChecks,
  HelpCircle,
  GitBranch,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { PLATFORMS } from "../types/conversation";
import { PromptBuilder } from "../context/PromptBuilder";

interface TransferProps {
  onTransferStart: () => void;
}

export default function Transfer({ onTransferStart }: TransferProps) {
  const { contextPackage, usageInfo, messageCount, currentPlatform } = useStore();
  const [transferring, setTransferring] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>("summary");
  const [transferError, setTransferError] = useState<string | null>(null);

  if (!contextPackage) return null;

  const prompt = PromptBuilder.buildContinuationPrompt(contextPackage);

  const handleTransfer = async (platformId: string) => {
    setTransferring(platformId);
    setTransferError(null);
    onTransferStart();

    try {
      const response = await chrome.runtime.sendMessage({
        type: "EXECUTE_TRANSFER",
        targetPlatform: platformId,
        prompt,
      });

      if (!response.success) {
        setTransferError(response.error || "Transfer failed");
      }
    } catch (err: any) {
      setTransferError(err.message || "Transfer failed");
    } finally {
      setTransferring(null);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggle = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const availablePlatforms = PLATFORMS.filter((p) => p.id !== currentPlatform);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Project header */}
      <div className="glass-card p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <p className="text-xs text-violet-400 font-medium uppercase tracking-wider mb-0.5">Project</p>
            <h3 className="text-base font-semibold text-white leading-tight">
              {contextPackage.projectName}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <MessageSquare size={12} className="text-slate-400" />
            <span className="text-xs text-slate-400">{messageCount} msgs</span>
          </div>
        </div>

        {/* Usage bar */}
        {usageInfo && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Context Usage</span>
              <span className={`text-xs font-medium ${
                usageInfo.usagePercentage > 80
                  ? "text-red-400"
                  : usageInfo.usagePercentage > 60
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}>
                {usageInfo.usagePercentage}%
              </span>
            </div>
            <div className="h-1.5 bg-slate-700/60 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  usageInfo.usagePercentage > 80
                    ? "bg-red-500"
                    : usageInfo.usagePercentage > 60
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
                style={{ width: `${usageInfo.usagePercentage}%` }}
              />
            </div>
            {usageInfo.warningMessage && (
              <div className="flex items-center gap-1.5 mt-2 p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                <AlertTriangle size={11} className="text-amber-400 shrink-0" />
                <p className="text-xs text-amber-300">{usageInfo.warningMessage}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Context sections */}
      <div className="space-y-2">
        {/* Goal */}
        <ContextSection
          icon={<Target size={13} className="text-violet-400" />}
          title="Goal"
          content={contextPackage.goal}
          expanded={expandedSection === "goal"}
          onToggle={() => toggle("goal")}
        />

        {/* Current Task */}
        <ContextSection
          icon={<Zap size={13} className="text-amber-400" />}
          title="Current Task"
          content={contextPackage.currentTask}
          expanded={expandedSection === "task"}
          onToggle={() => toggle("task")}
        />

        {/* Open Questions */}
        {contextPackage.openQuestions.length > 0 && (
          <ContextSection
            icon={<HelpCircle size={13} className="text-sky-400" />}
            title={`Open Questions (${contextPackage.openQuestions.length})`}
            content={contextPackage.openQuestions.map((q) => `• ${q}`).join("\n")}
            expanded={expandedSection === "questions"}
            onToggle={() => toggle("questions")}
          />
        )}

        {/* Decisions */}
        {contextPackage.decisions.length > 0 && (
          <ContextSection
            icon={<GitBranch size={13} className="text-emerald-400" />}
            title={`Decisions (${contextPackage.decisions.length})`}
            content={contextPackage.decisions.map((d) => `• ${d}`).join("\n")}
            expanded={expandedSection === "decisions"}
            onToggle={() => toggle("decisions")}
          />
        )}

        {/* Summary */}
        <ContextSection
          icon={<ListChecks size={13} className="text-rose-400" />}
          title="Summary"
          content={contextPackage.summary}
          expanded={expandedSection === "summary"}
          onToggle={() => toggle("summary")}
        />
      </div>

      {/* Transfer error */}
      {transferError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-xs text-red-400 flex items-start gap-1.5">
            <AlertTriangle size={12} className="shrink-0 mt-0.5" />
            {transferError}
          </p>
        </div>
      )}

      {/* Platform buttons */}
      <div className="space-y-2">
        <p className="text-xs text-slate-400 font-medium">Continue in...</p>
        <div className="grid grid-cols-1 gap-2">
          {availablePlatforms.map((platform) => (
            <button
              key={platform.id}
              onClick={() => handleTransfer(platform.id)}
              disabled={!!transferring}
              className="group flex items-center justify-between px-3 py-2.5 rounded-xl
                bg-slate-800/60 border border-slate-700/40 hover:border-slate-600/60
                hover:bg-slate-700/60 transition-all duration-200 disabled:opacity-50
                disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">{platform.icon}</span>
                <span className="text-sm font-medium text-slate-200">
                  {transferring === platform.id ? "Opening..." : platform.name}
                </span>
              </div>
              <ArrowRight
                size={14}
                className="text-slate-500 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Copy prompt */}
      <button
        onClick={handleCopy}
        className="w-full flex items-center justify-center gap-2 py-2 text-xs text-slate-400 
          hover:text-slate-200 transition-colors border border-slate-700/40 rounded-xl hover:border-slate-600/60"
      >
        {copied ? (
          <>
            <Check size={12} className="text-emerald-400" /> Copied to clipboard!
          </>
        ) : (
          <>
            <Copy size={12} /> Copy continuation prompt
          </>
        )}
      </button>
    </div>
  );
}

// Collapsible context section
function ContextSection({
  icon,
  title,
  content,
  expanded,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  content: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-medium text-slate-300">{title}</span>
        </div>
        {expanded ? (
          <ChevronUp size={13} className="text-slate-500" />
        ) : (
          <ChevronDown size={13} className="text-slate-500" />
        )}
      </button>
      {expanded && (
        <div className="px-3 pb-3 border-t border-slate-700/30">
          <p className="text-xs text-slate-300 leading-relaxed mt-2 whitespace-pre-line">
            {content}
          </p>
        </div>
      )}
    </div>
  );
}
