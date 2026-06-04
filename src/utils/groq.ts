import axios from "axios";
import { Message } from "../types/conversation";
import { ContextPackage } from "../types/context";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";

/**
 * Validate a Groq API key format
 */
export function isValidGroqKey(key: string): boolean {
  return key.startsWith("gsk_") && key.length > 20;
}

/**
 * Build the system prompt for context extraction
 */
function buildExtractionSystemPrompt(): string {
  return `You are an expert at analyzing AI conversations and extracting structured context.
Your job is to analyze a conversation and return ONLY a valid JSON object with no extra text, no markdown, no code blocks.

Extract the following fields:
- projectName: Short name for the project/topic being discussed (max 50 chars)
- goal: The main goal or objective of the conversation (1-2 sentences)
- currentTask: What was being worked on most recently (1 sentence)
- completedTasks: Array of tasks/topics that have been resolved or completed
- decisions: Array of important decisions made during the conversation
- constraints: Array of technical constraints, requirements, or limitations mentioned
- openQuestions: Array of unresolved questions or issues
- importantCode: Array of important code snippets (as strings, keep them concise)
- filesMentioned: Array of filenames or paths mentioned
- lastUserIntent: What the user was trying to accomplish in their last message
- summary: A concise paragraph summarizing the entire conversation

Return ONLY the JSON object. No preamble, no explanation, no markdown.`;
}

/**
 * Format messages for the Groq prompt
 */
function formatMessagesForPrompt(messages: Message[]): string {
  return messages
    .map(
      (m, i) =>
        `[${i + 1}] ${m.role.toUpperCase()}: ${m.content.substring(0, 2000)}${m.content.length > 2000 ? "..." : ""}`
    )
    .join("\n\n");
}

/**
 * Parse and validate the Groq response JSON
 */
function parseContextResponse(rawText: string): ContextPackage {
  // Strip markdown code blocks if present
  let cleaned = rawText
    .replace(/```json\n?/gi, "")
    .replace(/```\n?/gi, "")
    .trim();

  // Try to extract JSON from response if there's extra text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }

  let parsed: any;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Failed to parse JSON response from Groq: ${cleaned.substring(0, 200)}`);
  }

  // Validate and coerce required fields
  const context: ContextPackage = {
    projectName: String(parsed.projectName || "Untitled Project"),
    goal: String(parsed.goal || "No goal extracted"),
    currentTask: String(parsed.currentTask || "No current task"),
    completedTasks: Array.isArray(parsed.completedTasks)
      ? parsed.completedTasks.map(String)
      : [],
    decisions: Array.isArray(parsed.decisions)
      ? parsed.decisions.map(String)
      : [],
    constraints: Array.isArray(parsed.constraints)
      ? parsed.constraints.map(String)
      : [],
    openQuestions: Array.isArray(parsed.openQuestions)
      ? parsed.openQuestions.map(String)
      : [],
    importantCode: Array.isArray(parsed.importantCode)
      ? parsed.importantCode.map(String)
      : [],
    filesMentioned: Array.isArray(parsed.filesMentioned)
      ? parsed.filesMentioned.map(String)
      : [],
    lastUserIntent: String(parsed.lastUserIntent || ""),
    summary: String(parsed.summary || "No summary available"),
  };

  return context;
}

/**
 * Main function: generate context package from conversation messages
 */
export async function generateContext(
  messages: Message[],
  apiKey: string,
  model: string = DEFAULT_MODEL
): Promise<ContextPackage> {
  if (!apiKey) {
    throw new Error("Groq API key is required. Please add it in Settings.");
  }

  if (!messages || messages.length === 0) {
    throw new Error("No messages to analyze. Please have a conversation first.");
  }

  const conversationText = formatMessagesForPrompt(messages);

  const requestBody = {
    model,
    max_tokens: 2000,
    temperature: 0.1, // Low temperature for consistent structured output
    messages: [
      {
        role: "system",
        content: buildExtractionSystemPrompt(),
      },
      {
        role: "user",
        content: `Analyze this AI conversation and extract structured context:\n\n${conversationText}`,
      },
    ],
  };

  try {
    const response = await axios.post(GROQ_API_URL, requestBody, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });

    const rawText = response.data?.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error("Empty response from Groq API");
    }

    return parseContextResponse(rawText);
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.error?.message || error.message;

      if (status === 401) {
        throw new Error("Invalid Groq API key. Please check your settings.");
      } else if (status === 429) {
        throw new Error("Groq rate limit exceeded. Please wait a moment and try again.");
      } else if (status === 400) {
        throw new Error(`Groq API error: ${message}`);
      } else if (error.code === "ECONNABORTED") {
        throw new Error("Request timed out. Please try again.");
      } else {
        throw new Error(`Groq API error (${status}): ${message}`);
      }
    }
    throw error;
  }
}

/**
 * Test if a Groq API key is valid by making a minimal request
 */
export async function testGroqApiKey(apiKey: string): Promise<boolean> {
  try {
    await axios.post(
      GROQ_API_URL,
      {
        model: DEFAULT_MODEL,
        max_tokens: 10,
        messages: [{ role: "user", content: "Hi" }],
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );
    return true;
  } catch (error: any) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return false;
    }
    // Other errors (rate limit, network) don't mean the key is invalid
    return true;
  }
}
