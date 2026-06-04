import { ContextPackage } from "../types/context";

/**
 * PromptBuilder generates optimized continuation prompts
 * that can be injected into any AI platform.
 */
export class PromptBuilder {
  /**
   * Build the full continuation prompt from a context package
   */
  static buildContinuationPrompt(context: ContextPackage): string {
    const sections: string[] = [];

    sections.push(
      `You are continuing a conversation from another AI assistant. Here is the full context of what was discussed:`
    );

    sections.push(`\nPROJECT: ${context.projectName}`);
    sections.push(`\nGOAL:\n${context.goal}`);
    sections.push(`\nCURRENT TASK:\n${context.currentTask}`);

    if (context.completedTasks.length > 0) {
      sections.push(
        `\nCOMPLETED TASKS:\n${context.completedTasks.map((t) => `• ${t}`).join("\n")}`
      );
    }

    if (context.decisions.length > 0) {
      sections.push(
        `\nIMPORTANT DECISIONS MADE:\n${context.decisions.map((d) => `• ${d}`).join("\n")}`
      );
    }

    if (context.constraints.length > 0) {
      sections.push(
        `\nCONSTRAINTS & REQUIREMENTS:\n${context.constraints.map((c) => `• ${c}`).join("\n")}`
      );
    }

    if (context.openQuestions.length > 0) {
      sections.push(
        `\nOPEN QUESTIONS:\n${context.openQuestions.map((q) => `• ${q}`).join("\n")}`
      );
    }

    if (context.importantCode.length > 0) {
      sections.push(
        `\nIMPORTANT CODE SNIPPETS:\n${context.importantCode
          .map((c) => `\`\`\`\n${c}\n\`\`\``)
          .join("\n")}`
      );
    }

    if (context.filesMentioned.length > 0) {
      sections.push(
        `\nFILES MENTIONED:\n${context.filesMentioned.map((f) => `• ${f}`).join("\n")}`
      );
    }

    sections.push(`\nCONVERSATION SUMMARY:\n${context.summary}`);
    sections.push(`\nLAST USER INTENT:\n${context.lastUserIntent}`);

    sections.push(
      `\n---\nPlease continue helping the user from where the previous conversation left off. Pick up exactly where we left off and continue with the current task.`
    );

    return sections.join("\n");
  }

  /**
   * Build a shorter summary prompt for character-limited inputs
   */
  static buildCompactPrompt(context: ContextPackage): string {
    return `[Continuing from another AI]\nProject: ${context.projectName}\nGoal: ${context.goal}\nCurrent Task: ${context.currentTask}\nLast Intent: ${context.lastUserIntent}\n\nPlease continue helping me.`;
  }

  /**
   * Estimate the character length of the full prompt
   */
  static estimateLength(context: ContextPackage): number {
    return this.buildContinuationPrompt(context).length;
  }
}
