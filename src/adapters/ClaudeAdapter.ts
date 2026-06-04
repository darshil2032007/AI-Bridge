import { AIAdapter, Message, UsageInfo } from "../types/conversation";
import { estimateTokens, findTextInput, setInputValue, sleep } from "../utils/selectors";

/**
 * Adapter for Claude (claude.ai)
 * Updated selectors based on Claude's actual 2025 DOM structure
 */
export class ClaudeAdapter implements AIAdapter {

  async extractMessages(): Promise<Message[]> {
    const messages: Message[] = [];

    // Strategy 1: Claude uses !font-user-message for user messages
    // Find the main conversation container (max-w-3xl is Claude's chat width)
    const chatContainers = document.querySelectorAll('div[class*="max-w-3xl"]');

    for (const container of chatContainers) {
      const children = Array.from(container.children);
      if (children.length < 2) continue;

      let found = false;
      for (const child of children) {
        const el = child as HTMLElement;
        const text = el.innerText?.trim();
        if (!text || text.length < 5) continue;

        const hasUserMsg = el.querySelector('div[class*="user-message"]') !== null;
        const isUserByClass = el.className.includes("user-message");

        messages.push({
          role: hasUserMsg || isUserByClass ? "user" : "assistant",
          content: text,
        });
        found = true;
      }
      if (found && messages.length > 1) break;
    }

    // Strategy 2: directly select user message divs and find their siblings
    if (messages.length === 0) {
      const userMsgDivs = document.querySelectorAll('div[class*="user-message"]');

      for (const userDiv of userMsgDivs) {
        // Walk up to find the turn wrapper
        const turnWrapper = userDiv.closest('div[class*="flex-row"], div[class*="flex flex-row"], div[class*="gap-2"]');
        if (!turnWrapper) continue;

        const parent = turnWrapper.parentElement;
        if (!parent) continue;

        // Get all sibling turns in this conversation
        const siblings = Array.from(parent.children);
        for (const sib of siblings) {
          const el = sib as HTMLElement;
          const text = el.innerText?.trim();
          if (!text || text.length < 5) continue;

          const isUser = el.querySelector('div[class*="user-message"]') !== null;
          messages.push({
            role: isUser ? "user" : "assistant",
            content: text,
          });
        }
        if (messages.length > 0) break;
      }
    }

    // Strategy 3: grab p.whitespace-pre-wrap, group by parent container
    if (messages.length === 0) {
      const seen = new Set<Element>();
      const paragraphs = document.querySelectorAll("p.whitespace-pre-wrap");

      for (const p of paragraphs) {
        // Find the nearest meaningful container
        const container = p.closest('div[class*="flex"]') || p.parentElement;
        if (!container || seen.has(container)) continue;
        seen.add(container);

        const text = (container as HTMLElement).innerText?.trim();
        if (!text || text.length < 5) continue;

        const isUser = container.querySelector('div[class*="user-message"]') !== null
          || container.className.includes("user-message");

        messages.push({
          role: isUser ? "user" : "assistant",
          content: text,
        });
      }
    }

    return messages;
  }

  async detectUsageInfo(): Promise<UsageInfo> {
    const messages = await this.extractMessages();
    const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
    const avgSize = messages.length > 0 ? totalChars / messages.length : 0;

    let warningMessage: string | undefined;
    let usagePercentage = 0;

    const warningPatterns = [
      /(\d+)\s+messages?\s+remaining/i,
      /context\s+window\s+(\d+)%\s+full/i,
      /running\s+low\s+on\s+context/i,
      /long\s+conversation/i,
    ];

    const pageText = document.body.innerText;
    for (const pattern of warningPatterns) {
      const match = pageText.match(pattern);
      if (match) {
        warningMessage = match[0];
        if (match[1]) {
          const remaining = parseInt(match[1]);
          if (!isNaN(remaining) && remaining < 100) {
            usagePercentage = Math.max(0, 100 - remaining);
          }
        }
        break;
      }
    }

    if (usagePercentage === 0) {
      const totalTokens = estimateTokens(messages.map((m) => m.content).join(" "));
      usagePercentage = Math.min(100, Math.round((totalTokens / 200000) * 100));
    }

    const fileUploadsDetected = document.querySelectorAll(
      '[class*="file-preview"], [class*="attachment"]'
    ).length;

    return {
      messageCount: messages.length,
      averageMessageSize: Math.round(avgSize),
      fileUploadsDetected,
      usagePercentage,
      warningMessage,
      tokenEstimate: estimateTokens(messages.map((m) => m.content).join(" ")),
    };
  }

  async insertPrompt(prompt: string): Promise<void> {
    await sleep(2000);

    const selectors = [
      '[contenteditable="true"][placeholder*="Reply"]',
      '[contenteditable="true"][placeholder*="message"]',
      '[contenteditable="true"][placeholder*="How can"]',
      'div[contenteditable="true"]',
      "textarea",
    ];

    let input: HTMLElement | null = null;
    for (const sel of selectors) {
      const elements = document.querySelectorAll(sel);
      for (const el of elements) {
        const rect = (el as HTMLElement).getBoundingClientRect();
        if (rect.width > 100) {
          input = el as HTMLElement;
          break;
        }
      }
      if (input) break;
    }

    if (!input) input = findTextInput();
    if (!input) throw new Error("Could not find Claude text input");

    input.focus();
    input.textContent = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(100);
    setInputValue(input, prompt);
  }
}
