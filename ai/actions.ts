import { generateObject, generateText } from "ai";
import { z } from "zod";

import { geminiFlashModel } from ".";
import { searchFAQs } from "@/db/queries";

// Analyze customer sentiment
export async function analyzeSentiment({ message }: { message: string }) {
  const { object: sentiment } = await generateObject({
    model: geminiFlashModel,
    prompt: `Analyze the sentiment of this customer message: "${message}". Consider frustration level, urgency, and emotional tone.`,
    schema: z.object({
      sentiment: z
        .enum(["positive", "neutral", "negative", "very-negative"])
        .describe("Overall sentiment of the message"),
      frustrationLevel: z
        .number()
        .min(0)
        .max(10)
        .describe("Frustration level from 0 (calm) to 10 (very frustrated)"),
      urgency: z
        .enum(["low", "medium", "high", "critical"])
        .describe("How urgent the customer's issue is"),
      shouldEscalate: z
        .boolean()
        .describe(
          "Whether this should be escalated to human support based on sentiment"
        ),
      escalationReason: z
        .string()
        .optional()
        .describe("Reason for escalation if shouldEscalate is true"),
    }),
  });

  return sentiment;
}

// Check if query can be answered or needs escalation
export async function shouldEscalateQuery({
  query,
  conversationHistory,
  attemptCount,
}: {
  query: string;
  conversationHistory: string;
  attemptCount: number;
}) {
  const { object: analysis } = await generateObject({
    model: geminiFlashModel,
    prompt: `Analyze this customer support conversation and determine if it should be escalated to a human agent.
    
Current query: "${query}"
Conversation history: ${conversationHistory}
Number of attempts to resolve: ${attemptCount}

Escalate if:
- Customer is requesting to speak with a human
- The issue is too complex or requires manual intervention
- Customer is very frustrated or angry
- The bot has failed to resolve the issue after 3 attempts
- The query involves sensitive account issues (billing disputes, security concerns)
- The query is about something not covered in FAQs`,
    schema: z.object({
      shouldEscalate: z.boolean().describe("Whether to escalate to human"),
      reason: z.string().describe("Detailed reason for the decision"),
      suggestedPriority: z
        .enum(["low", "medium", "high", "urgent"])
        .describe("Priority level if escalated"),
      category: z
        .string()
        .describe("Category of the issue (technical, billing, account, etc.)"),
    }),
  });

  return analysis;
}

// Find relevant FAQ
export async function findRelevantFAQ({ query }: { query: string }) {
  try {
    // First, search FAQs in database
    const faqs = await searchFAQs(query);

    if (faqs.length === 0) {
      return null;
    }

    // Use AI to pick the most relevant FAQ
    const { object: match } = await generateObject({
      model: geminiFlashModel,
      prompt: `Given the user query: "${query}"
      
And these potential FAQ matches:
${faqs.map((f, i) => `${i + 1}. Q: ${f.question}\nA: ${f.answer}`).join("\n\n")}

Select the most relevant FAQ that best answers the user's query. If none are relevant, return isRelevant as false.`,
      schema: z.object({
        isRelevant: z
          .boolean()
          .describe("Whether any FAQ is relevant to the query"),
        selectedIndex: z
          .number()
          .optional()
          .describe("Index of the most relevant FAQ (0-based)"),
        confidence: z
          .number()
          .min(0)
          .max(1)
          .describe("Confidence level in the match (0-1)"),
        adaptedAnswer: z
          .string()
          .optional()
          .describe(
            "The FAQ answer adapted to better fit the user's specific question"
          ),
      }),
    });

    if (match.isRelevant && match.selectedIndex !== undefined) {
      return {
        faq: faqs[match.selectedIndex],
        confidence: match.confidence,
        adaptedAnswer: match.adaptedAnswer,
      };
    }

    return null;
  } catch (error) {
    console.error("Error finding relevant FAQ:", error);
    return null;
  }
}

// Generate conversation summary
export async function generateConversationSummary({
  messages,
}: {
  messages: Array<{ role: string; content: string }>;
}) {
  const conversation = messages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const { text: summary } = await generateText({
    model: geminiFlashModel,
    prompt: `Summarize this customer support conversation in 2-3 sentences. Include: 
- Main issue/question
- Resolution status
- Any important details

Conversation:
${conversation}`,
  });

  return summary;
}

// Suggest next actions for agent
export async function suggestNextActions({
  conversationSummary,
  escalationReason,
}: {
  conversationSummary: string;
  escalationReason: string;
}) {
  const { object: suggestions } = await generateObject({
    model: geminiFlashModel,
    prompt: `Based on this escalated customer support case, suggest next actions for the human agent:

Summary: ${conversationSummary}
Escalation Reason: ${escalationReason}`,
    schema: z.object({
      suggestedActions: z
        .array(z.string())
        .describe("List of 3-5 specific actions the agent should take"),
      estimatedResolutionTime: z
        .string()
        .describe("Estimated time to resolve (e.g., '15 minutes', '1 hour')"),
      requiredTools: z
        .array(z.string())
        .describe("Tools or systems the agent might need to access"),
      customerExpectations: z
        .string()
        .describe("What the customer is expecting from this interaction"),
    }),
  });

  return suggestions;
}
