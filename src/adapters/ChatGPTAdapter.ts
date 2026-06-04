import { AIAdapter, Message, UsageInfo } from "../types/conversation";
import {
  cleanText,
  estimateTokens,
  findTextInput,
  setInputValue,
  sleep,
} from "../utils/selectors";

/**
 * Adapter for ChatGPT (chat.openai.com)
 * Uses resilient selectors that work across ChatGPT's various UI updates
 */
export class ChatGPTAdapter implements AIAdapter {
  /**
   * Extract all messages from the current ChatGPT conversation
   */
  async extractMessages(): Promise<Message[]> {
    const messages: Message[] = [];

    // ChatGPT uses data-message-author-role attribute - most reliable selector
    const turnElements = document.querySelectorAll("[data-message-author-role]");

    if (turnElements.length > 0) {
      for (const el of turnElements) {
        const role = el.getAttribute("data-message-author-role");
        if (role !== "user" && role !== "assistant") continue;

        // Find the content within the turn
        const contentEl =
          el.querySelector(".markdown") ||
          el.querySelector('[class*="prose"]') ||
          el.querySelector('[class*="content"]') ||
          el;

        const content = cleanText(contentEl);
        if (content) {
          messages.push({
            role: role as "user" | "assistant",
            content,
          });
        }
      }
    }

    // Fallback: look for article elements (another ChatGPT pattern)
    if (messages.length === 0) {
      const articles = document.querySelectorAll("article[data-testid]");
      for (const article of articles) {
        const testId = article.getAttribute("data-testid") || "";
        const isUser = testId.includes("user") || testId.includes("human");
        const isAssistant = testId.includes("assistant") || testId.includes("gpt");

        if (!isUser && !isAssistant) continue;

        const content = cleanText(article);
        if (content) {
          messages.push({
            role: isUser ? "user" : "assistant",
            content,
          });
        }
      }
    }

    // Second fallback: parse conversation by looking at layout structure
    if (messages.length === 0) {
      const allMessages = document.querySelectorAll(
        '[class*="message"], [class*="turn"], [class*="conversation-turn"]'
      );
      for (const msg of allMessages) {
        const text = cleanText(msg);
        if (text.length < 5) continue;

        // Heuristic: check if this looks like a user or assistant message
        const isInUserContainer =
          msg.closest('[class*="human"]') !== null ||
          msg.closest('[class*="user"]') !== null;

        messages.push({
          role: isInUserContainer ? "user" : "assistant",
          content: text,
        });
      }
    }

    return messages;
  }

  /**
   * Detect usage info - ChatGPT doesn't expose much, so we estimate
   */
  async detectUsageInfo(): Promise<UsageInfo> {
    const messages = await this.extractMessages();
    const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
    const avgSize = messages.length > 0 ? totalChars / messages.length : 0;

    // Check for any warning banners
    let warningMessage: string | undefined;
    const warningEl = document.querySelector('[class*="warning"], [class*="limit"]');
    if (warningEl) {
      const text = cleanText(warningEl);
      if (text.length > 0 && text.length < 200) {
        warningMessage = text;
      }
    }

    // Rough usage estimate based on token count
    const totalTokens = estimateTokens(
      messages.map((m) => m.content).join(" ")
    );
    const usagePercentage = Math.min(
      100,
      Math.round((totalTokens / 128000) * 100)
    );

    // Count file upload indicators
    const fileUploadsDetected = document.querySelectorAll(
      '[class*="file"], [class*="attachment"], [class*="upload"]'
    ).length;

    return {
      messageCount: messages.length,
      averageMessageSize: Math.round(avgSize),
      fileUploadsDetected,
      usagePercentage,
      warningMessage,
      tokenEstimate: totalTokens,
    };
  }

  /**
   * Insert a prompt into the ChatGPT text input
   */
  async insertPrompt(prompt: string): Promise<void> {
    // Wait for input to be available
    await sleep(1500);

    // Try specific ChatGPT selectors first
    const selectors = [
      "#prompt-textarea",
      '[data-testid="prompt-textarea"]',
      'textarea[placeholder*="message"]',
      'div[contenteditable="true"][data-lexical-editor]',
      'div[contenteditable="true"]',
    ];

    let input: HTMLElement | null = null;
    for (const sel of selectors) {
      input = document.querySelector(sel) as HTMLElement;
      if (input) break;
    }

    if (!input) {
      input = findTextInput();
    }

    if (!input) {
      throw new Error("Could not find ChatGPT text input");
    }

    input.focus();
    setInputValue(input, prompt);

    // Additional React event dispatch for ChatGPT's Lexical editor
    const inputEvent = new InputEvent("input", {
      bubbles: true,
      cancelable: true,
      inputType: "insertText",
      data: prompt,
    });
    input.dispatchEvent(inputEvent);
  }
}
