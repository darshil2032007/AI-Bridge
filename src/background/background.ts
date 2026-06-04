/**
 * Background Service Worker (Manifest V3)
 * Handles tab management, cross-tab messaging, and the transfer flow.
 */

// Map platform IDs to their URLs
const PLATFORM_URLS: Record<string, string> = {
  chatgpt: "https://chatgpt.com",
  claude: "https://claude.ai",
  gemini: "https://gemini.google.com",
  perplexity: "https://www.perplexity.ai",
  grok: "https://grok.com",
};

// Map URLs to the content script message targets
const URL_TO_PLATFORM: Record<string, string> = {
  "chat.openai.com": "chatgpt",
  "chatgpt.com": "chatgpt",
  "claude.ai": "claude",
  "gemini.google.com": "gemini",
  "perplexity.ai": "perplexity",
  "grok.com": "grok",
  "x.com": "grok",
};

/**
 * Get current active tab
 */
async function getActiveTab(): Promise<any> {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0] || null;
}

/**
 * Detect which AI platform is active in the current tab
 */
async function detectCurrentPlatform(): Promise<string | null> {
  const tab = await getActiveTab();
  if (!tab?.url) return null;

  const url = new URL(tab.url);
  for (const [domain, platform] of Object.entries(URL_TO_PLATFORM)) {
    if (url.hostname.includes(domain)) {
      return platform;
    }
  }
  return null;
}

/**
 * Transfer flow: open target platform, wait for load, inject prompt
 */
async function executeTransfer(
  targetPlatform: string,
  prompt: string
): Promise<{ success: boolean; error?: string }> {
  const targetUrl = PLATFORM_URLS[targetPlatform];
  if (!targetUrl) {
    return { success: false, error: `Unknown platform: ${targetPlatform}` };
  }

  try {
    // Open new tab to the target AI platform
    const tab = await chrome.tabs.create({ url: targetUrl, active: true });
    const tabId = tab.id!;

    // Wait for the tab to fully load
    await waitForTabLoad(tabId, 15000);

    // Give the app a bit more time to hydrate
    await sleep(2500);

    // Inject the prompt via content script message
    const response = await chrome.tabs.sendMessage(tabId, {
      type: "INSERT_PROMPT",
      prompt,
    });

    if (!response?.success) {
      throw new Error(response?.error || "Failed to insert prompt");
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Wait for a tab to finish loading
 */
function waitForTabLoad(tabId: number, timeout = 15000): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      resolve(); // Resolve anyway - the page might be usable
    }, timeout);

    function listener(
      id: number,
      info: any
    ) {
      if (id === tabId && info.status === "complete") {
        clearTimeout(timer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    }

    chrome.tabs.onUpdated.addListener(listener);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Message handler for popup requests
chrome.runtime.onMessage.addListener((message: any, _sender: any, sendResponse: (r: any) => void) => {
  if (message.type === "DETECT_PLATFORM") {
    detectCurrentPlatform()
      .then((platform) => sendResponse({ success: true, platform }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (message.type === "EXTRACT_FROM_CURRENT_TAB") {
    getActiveTab().then(async (tab) => {
      if (!tab?.id) {
        sendResponse({ success: false, error: "No active tab found" });
        return;
      }

      try {
        const response = await chrome.tabs.sendMessage(tab.id, {
          type: "EXTRACT_MESSAGES",
        });
        sendResponse(response);
      } catch (err: any) {
        sendResponse({
          success: false,
          error:
            "Could not connect to page. Make sure you are on a supported AI platform.",
        });
      }
    });
    return true;
  }

  if (message.type === "DETECT_USAGE_FROM_CURRENT_TAB") {
    getActiveTab().then(async (tab) => {
      if (!tab?.id) {
        sendResponse({ success: false, error: "No active tab found" });
        return;
      }

      try {
        const response = await chrome.tabs.sendMessage(tab.id, {
          type: "DETECT_USAGE",
        });
        sendResponse(response);
      } catch (err: any) {
        sendResponse({ success: false, error: err.message });
      }
    });
    return true;
  }

  if (message.type === "EXECUTE_TRANSFER") {
    executeTransfer(message.targetPlatform, message.prompt)
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true;
  }
});
