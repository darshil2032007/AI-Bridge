import { AIAdapter, Message, UsageInfo } from "../types/conversation";
import {
  cleanText,
  estimateTokens,
  findTextInput,
  setInputValue,
  sleep,
} from "../utils/selectors";

export class GrokAdapter implements AIAdapter {
  async extractMessages(): Promise<Message[]> {
    const messages: Message[] = [];

    console.log("AI Bridge: Extracting Grok messages");

    const selectors = [
      "article",
      '[data-testid*="message"]',
      '[data-testid*="conversation"]',
      '[data-testid*="chat"]',
      '[class*="message"]',
      '[class*="conversation"]',
      '[class*="assistant"]',
      '[class*="user"]',
    ];

    const containers = new Set<Element>();

    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => {
        containers.add(el);
      });
    });

    containers.forEach((container) => {
      const text = cleanText(container);

      if (!text) return;
      if (text.length < 10) return;

      const html = container.outerHTML.toLowerCase();

      let role: "user" | "assistant" = "assistant";

      if (
        html.includes("user") ||
        html.includes("human") ||
        html.includes("prompt")
      ) {
        role = "user";
      }

      messages.push({
        role,
        content: text,
      });
    });

    console.log("AI Bridge Grok messages:", messages);

    return messages;
  }

  async detectUsageInfo(): Promise<UsageInfo> {
    const messages = await this.extractMessages();

    const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);

    const avgSize = messages.length > 0 ? totalChars / messages.length : 0;

    const totalTokens = estimateTokens(
      messages.map((m) => m.content).join(" "),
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
    console.log("AI Bridge: insertPrompt called");

    await sleep(2000);

    const selectors = [
      "textarea",
      '[contenteditable="true"]',
      '[role="textbox"]',
      'div[contenteditable="true"]',
      'textarea[placeholder*="Ask"]',
      'textarea[placeholder*="Grok"]',
    ];

    let input: HTMLElement | null = null;

    for (const selector of selectors) {
      const found = document.querySelector(selector);

      console.log("AI Bridge selector:", selector, found);

      if (found) {
        input = found as HTMLElement;
        break;
      }
    }

    if (!input) {
      input = findTextInput();
    }

    if (!input) {
      throw new Error("Could not find Grok input box");
    }

    console.log("AI Bridge found input:", input);

    input.focus();
    console.log("Found Grok input:", input);
    setInputValue(input, prompt);

    input.dispatchEvent(
      new Event("input", {
        bubbles: true,
      }),
    );

    input.dispatchEvent(
      new Event("change", {
        bubbles: true,
      }),
    );
  }
}
