import { AIAdapter, Message, UsageInfo } from "../types/conversation";
import {
  cleanText,
  estimateTokens,
  findTextInput,
  setInputValue,
  sleep,
} from "../utils/selectors";

/**
 * Adapter for Google Gemini (gemini.google.com)
 */
export class GeminiAdapter implements AIAdapter {
  async extractMessages(): Promise<Message[]> {
    const messages: Message[] = [];

    // Gemini uses specific component tags
    const queryContainers = document.querySelectorAll(
      "user-query, [class*='user-query'], [class*='user-message']"
    );
    const responseContainers = document.querySelectorAll(
      "model-response, [class*='model-response'], [class*='response-content']"
    );

    if (queryContainers.length > 0 || responseContainers.length > 0) {
      const allTurns: { el: Element; role: "user" | "assistant" }[] = [];

      queryContainers.forEach((el) => allTurns.push({ el, role: "user" }));
      responseContainers.forEach((el) =>
        allTurns.push({ el, role: "assistant" })
      );

      allTurns.sort((a, b) => {
        const pos = a.el.compareDocumentPosition(b.el);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

      for (const { el, role } of allTurns) {
        const content = cleanText(el);
        if (content && content.length > 1) {
          messages.push({ role, content });
        }
      }

      return messages;
    }

    // Fallback: conversation-turn elements
    const turns = document.querySelectorAll(
      "conversation-turn, [class*='conversation-turn'], [class*='chat-turn']"
    );

    for (const turn of turns) {
      const isUser =
        turn.querySelector("[class*='user'], [class*='human']") !== null ||
        turn.hasAttribute("data-is-human");

      const content = cleanText(turn);
      if (content.length > 1) {
        messages.push({
          role: isUser ? "user" : "assistant",
          content,
        });
      }
    }

    return messages;
  }

  async detectUsageInfo(): Promise<UsageInfo> {
    const messages = await this.extractMessages();
    const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
    const avgSize = messages.length > 0 ? totalChars / messages.length : 0;
    const totalTokens = estimateTokens(
      messages.map((m) => m.content).join(" ")
    );

    let warningMessage: string | undefined;
    const warningEl = document.querySelector(
      '[class*="warning"], [class*="limit"], [role="alert"]'
    );
    if (warningEl) {
      const text = cleanText(warningEl);
      if (text.length > 5 && text.length < 300) warningMessage = text;
    }

    const fileUploadsDetected = document.querySelectorAll(
      '[class*="file-chip"], [class*="attachment"], [class*="image-chip"]'
    ).length;

    return {
      messageCount: messages.length,
      averageMessageSize: Math.round(avgSize),
      fileUploadsDetected,
      usagePercentage: Math.min(100, Math.round((totalTokens / 32000) * 100)),
      warningMessage,
      tokenEstimate: totalTokens,
    };
  }

  async insertPrompt(prompt: string): Promise<void> {
    await sleep(2000);

    const selectors = [
      "rich-textarea [contenteditable='true']",
      "[class*='ql-editor']",
      "textarea[placeholder]",
      '[contenteditable="true"]',
    ];

    let input: HTMLElement | null = null;
    for (const sel of selectors) {
      input = document.querySelector(sel) as HTMLElement;
      if (input) break;
    }

    if (!input) input = findTextInput();
    if (!input) throw new Error("Could not find Gemini text input");

    input.focus();
    setInputValue(input, prompt);
  }
}
