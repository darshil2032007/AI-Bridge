import { Message } from "../types/conversation";
import { ContextPackage } from "../types/context";
import { generateContext } from "../utils/groq";

/**
 * ContextEngine orchestrates the extraction of structured context
 * from raw conversation messages using the Groq API.
 */
export class ContextEngine {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model = "llama-3.3-70b-versatile") {
    this.apiKey = apiKey;
    this.model = model;
  }

  /**
   * Generate a structured context package from conversation messages
   */
  async generateContextPackage(messages: Message[]): Promise<ContextPackage> {
    if (!messages || messages.length === 0) {
      throw new Error(
        "No conversation messages found. Please have a conversation first."
      );
    }

    if (!this.apiKey) {
      throw new Error(
        "Groq API key not configured. Please add it in Settings."
      );
    }

    // Limit messages to avoid token limits (keep most recent)
    const truncatedMessages = this.truncateMessages(messages, 50);

    return generateContext(truncatedMessages, this.apiKey, this.model);
  }

  /**
   * Truncate messages to fit within token limits
   * Keeps first message (for context) and most recent messages
   */
  private truncateMessages(messages: Message[], maxCount: number): Message[] {
    if (messages.length <= maxCount) return messages;

    // Always keep first message for context, then latest messages
    const first = messages[0];
    const recent = messages.slice(-(maxCount - 1));

    // Avoid duplicates
    if (recent[0] === first) return recent;
    return [first, ...recent];
  }

  /**
   * Update the API key
   */
  setApiKey(key: string): void {
    this.apiKey = key;
  }
}
