console.log("AI Bridge Grok Loaded");
import { GrokAdapter } from "../adapters/GrokAdapter";

const adapter = new GrokAdapter();

chrome.runtime.onMessage.addListener(
  (message: any, _sender: any, sendResponse: (r: any) => void) => {
    if (message.type === "PING") {
      sendResponse({ success: true });
      return true;
    }
    if (message.type === "EXTRACT_MESSAGES") {
      adapter
        .extractMessages()
        .then((messages) => sendResponse({ success: true, messages }))
        .catch((error) =>
          sendResponse({ success: false, error: error.message }),
        );
      return true;
    }
    if (message.type === "DETECT_USAGE") {
      adapter
        .detectUsageInfo()
        .then((usage) => sendResponse({ success: true, usage }))
        .catch((error) =>
          sendResponse({ success: false, error: error.message }),
        );
      return true;
    }
    if (message.type === "INSERT_PROMPT") {
      adapter
        .insertPrompt(message.prompt)
        .then(() => sendResponse({ success: true }))
        .catch((error) =>
          sendResponse({ success: false, error: error.message }),
        );
      return true;
    }
  },
);
