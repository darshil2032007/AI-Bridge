/**
 * Resilient selector strategies that don't rely on brittle class names.
 * Uses multiple fallback approaches to find elements.
 */

/**
 * Wait for an element matching any of the provided selectors to appear in the DOM
 */
export async function waitForElement(
  selectors: string[],
  timeout = 10000,
  interval = 200
): Promise<Element | null> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    await sleep(interval);
  }
  return null;
}

/**
 * Sleep utility
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Find elements by text content (partial match)
 */
export function findElementByText(
  tagName: string,
  text: string,
  container: Element | Document = document
): Element | null {
  const elements = container.querySelectorAll(tagName);
  for (const el of elements) {
    if (el.textContent?.toLowerCase().includes(text.toLowerCase())) {
      return el;
    }
  }
  return null;
}

/**
 * Find the main text input / textarea on a page using multiple strategies
 */
export function findTextInput(): HTMLElement | null {
  // Strategy 1: Common contenteditable divs (ChatGPT, Claude)
  const contentEditables = document.querySelectorAll(
    '[contenteditable="true"]'
  );
  for (const el of contentEditables) {
    const rect = (el as HTMLElement).getBoundingClientRect();
    // Must be visible and reasonably sized
    if (rect.width > 100 && rect.height > 20) {
      return el as HTMLElement;
    }
  }

  // Strategy 2: Textareas
  const textareas = document.querySelectorAll("textarea");
  for (const el of textareas) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 100 && rect.height > 20 && !el.hidden) {
      return el;
    }
  }

  // Strategy 3: Input fields with placeholder text hints
  const inputs = document.querySelectorAll<HTMLInputElement>(
    'input[type="text"], input:not([type])'
  );
  for (const el of inputs) {
    const placeholder = el.placeholder?.toLowerCase() || "";
    if (
      placeholder.includes("message") ||
      placeholder.includes("ask") ||
      placeholder.includes("search") ||
      placeholder.includes("type")
    ) {
      return el;
    }
  }

  return null;
}

/**
 * Set value on both React-controlled and regular inputs
 */
export function setInputValue(
  element: HTMLElement,
  value: string
): void {
  // Textarea
  if (element instanceof HTMLTextAreaElement) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value"
    )?.set;

    setter?.call(element, value);

    element.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        data: value,
      })
    );

    return;
  }

  // Input
  if (element instanceof HTMLInputElement) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set;

    setter?.call(element, value);

    element.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        data: value,
      })
    );

    return;
  }

  // Contenteditable (Grok / modern AI UIs)
  if (
    element.getAttribute("contenteditable") === "true"
  ) {
    element.focus();

    document.execCommand("selectAll", false);
    document.execCommand("insertText", false, value);

    element.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        data: value,
        inputType: "insertText",
      })
    );

    element.dispatchEvent(
      new KeyboardEvent("keyup", {
        bubbles: true,
      })
    );

    return;
  }
}

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 chars)
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Extract text content from an element, cleaning up whitespace
 */
export function cleanText(element: Element): string {
  return (element.textContent || "").replace(/\s+/g, " ").trim();
}
