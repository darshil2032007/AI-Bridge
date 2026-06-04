import { AIAdapter, Message, UsageInfo } from "../types/conversation";
import {
  cleanText,
  estimateTokens,
  findTextInput,
  setInputValue,
  sleep,
} from "../utils/selectors";

/**
 * Adapter for Perplexity AI (perplexity.ai)
 */
export class PerplexityAdapter implements AIAdapter {
  async extractMessages(): Promise<Message[]> {
    const messages: Message[] = [];

    // Perplexity structures conversations with query/answer sections
    const queries = document.querySelectorAll(
      '[class*="query-text"], [data-testid*="query"], h1[class*="query"]'
    );
    const answers = document.querySelectorAll(
      '[class*="prose"], [class*="answer"], [class*="response"]'
    );

    if (queries.length > 0) {
      const allTurns: { el: Element; role: "user" | "assistant" }[] = [];
      queries.forEach((el) => allTurns.push({ el, role: "user" }));
      answers.forEach((el) => allTurns.push({ el, role: "assistant" }));

      allTurns.sort((a, b) => {
        const pos = a.el.compareDocumentPosition(b.el);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

      for (const { el, role } of allTurns) {
        const content = cleanText(el);
        if (content && content.length > 2) {
          messages.push({ role, content });
        }
      }

      return messages;
    }

    // Fallback: look for alternating sections
    const sections = document.querySelectorAll(
      "section, [class*='thread-item'], [class*='chat-item']"
    );
    for (const section of sections) {
      const isQuery =
        section.querySelector("h1, h2, [class*='query']") !== null;
      const content = cleanText(section);
      if (content.length > 2) {
        messages.push({
          role: isQuery ? "user" : "assistant",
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

    return {
      messageCount: messages.length,
      averageMessageSize: Math.round(avgSize),
      fileUploadsDetected: 0,
      usagePercentage: Math.min(100, Math.round((totalTokens / 100000) * 100)),
      tokenEstimate: totalTokens,
    };
  }

  async insertPrompt(prompt: string): Promise<void> {
    await sleep(2000);

    const selectors = [
      'textarea[placeholder*="Ask"]',
      'textarea[placeholder*="Search"]',
      'textarea[placeholder*="Follow"]',
      '[contenteditable="true"]',
      "textarea",
    ];

    let input: HTMLElement | null = null;
    for (const sel of selectors) {
      input = document.querySelector(sel) as HTMLElement;
      if (input) break;
    }

    if (!input) input = findTextInput();
    if (!input) throw new Error("Could not find Perplexity text input");

    input.focus();
    setInputValue(input, prompt);
  }
}
