// Core message structure for all AI platform conversations
export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

// Usage information tracked per platform
export interface UsageInfo {
  messageCount: number;
  averageMessageSize: number;
  fileUploadsDetected: number;
  usagePercentage?: number; // 0-100
  warningMessage?: string; // e.g. "10 messages remaining"
  tokenEstimate?: number;
}

// Supported AI platforms
export type AIPlatform =
  | "chatgpt"
  | "claude"
  | "gemini"
  | "perplexity"
  | "grok";

// Platform metadata
export interface PlatformInfo {
  id: AIPlatform;
  name: string;
  url: string;
  color: string;
  icon: string;
}

export const PLATFORMS: PlatformInfo[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    url: "https://chat.openai.com",
    color: "#10a37f",
    icon: "💬",
  },
  {
    id: "claude",
    name: "Claude",
    url: "https://claude.ai",
    color: "#d97706",
    icon: "🤖",
  },
  {
    id: "gemini",
    name: "Gemini",
    url: "https://gemini.google.com",
    color: "#4285f4",
    icon: "✨",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    url: "https://www.perplexity.ai",
    color: "#7c3aed",
    icon: "🔍",
  },
  {
    id: "grok",
    name: "Grok",
    url: "https://grok.com",
    color: "#1d9bf0",
    icon: "⚡",
  },
];

// Adapter interface all platform adapters must implement
export interface AIAdapter {
  extractMessages(): Promise<Message[]>;
  detectUsageInfo(): Promise<UsageInfo>;
  insertPrompt(prompt: string): Promise<void>;
}
