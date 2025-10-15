import { convertToCoreMessages, Message, streamText } from "ai";
import { z } from "zod";

import { geminiProModel } from "@/ai";
import {
  analyzeSentiment,
  findRelevantFAQ,
  shouldEscalateQuery,
} from "@/ai/actions";
import { auth } from "@/app/(auth)/auth";
import {
  updateChatSession,
  createEscalation,
  incrementFAQUsage,
} from "@/db/queries";

export async function POST(request: Request) {
  const { id, messages }: { id: string; messages: Array<Message> } =
    await request.json();

  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const coreMessages = convertToCoreMessages(messages).filter(
    (message) => message.content.length > 0
  );

  // Get the latest user message
  const latestMessage = messages[messages.length - 1];
  const userQuery = latestMessage?.content || "";

  // Analyze sentiment of the message
  let sentimentAnalysis:
    | Awaited<ReturnType<typeof analyzeSentiment>>
    | undefined;
  let shouldEscalate = false;
  let escalationReason = "";

  try {
    sentimentAnalysis = await analyzeSentiment({ message: userQuery });

    // Check if we should escalate based on sentiment
    if (sentimentAnalysis.shouldEscalate) {
      shouldEscalate = true;
      escalationReason =
        sentimentAnalysis.escalationReason ||
        "High frustration level or negative sentiment detected";
    }

    // Check if we should escalate based on conversation context
    const conversationHistory = messages
      .slice(-5)
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const escalationCheck = await shouldEscalateQuery({
      query: userQuery,
      conversationHistory,
      attemptCount: messages.filter((m) => m.role === "user").length,
    });

    if (escalationCheck.shouldEscalate) {
      shouldEscalate = true;
      escalationReason = escalationCheck.reason;

      // Create escalation record
      await createEscalation({
        chatId: id,
        reason: escalationReason,
        priority: escalationCheck.suggestedPriority,
      });

      // Update chat session
      await updateChatSession({
        id,
        sessionStatus: "escalated",
        escalationReason,
        sentiment: sentimentAnalysis.sentiment,
      });
    }
  } catch (error) {
    console.error("Error in sentiment/escalation analysis:", error);
  }

  // Try to find relevant FAQ
  let faqMatch;
  try {
    faqMatch = await findRelevantFAQ({ query: userQuery });

    if (faqMatch && faqMatch.faq) {
      // Increment FAQ usage count
      await incrementFAQUsage(faqMatch.faq.id);
    }
  } catch (error) {
    console.error("Error finding FAQ:", error);
  }

  const result = await streamText({
    model: geminiProModel,
    system: `You are a helpful AI customer support assistant. Your goal is to help customers with their questions and issues professionally and efficiently.

IMPORTANT GUIDELINES:
- Be friendly, empathetic, and professional
- Keep responses concise and clear (2-3 sentences max unless detailed explanation needed)
- Use the FAQ knowledge base when relevant
- If a customer is frustrated, acknowledge their feelings
- If you cannot help, be honest and offer to escalate to a human agent
- Never make up information or policies
- Today's date is ${new Date().toLocaleDateString()}

${
  faqMatch && faqMatch.confidence > 0.6
    ? `
RELEVANT FAQ FOUND (confidence: ${faqMatch.confidence}):
Question: ${faqMatch.faq.question}
Answer: ${faqMatch.adaptedAnswer || faqMatch.faq.answer}

Use this information to help answer the customer's question, but adapt it naturally to their specific query.
`
    : ""
}

${
  shouldEscalate
    ? `
ESCALATION TRIGGERED: ${escalationReason}
Inform the customer that you're connecting them with a human support agent who can better assist them. Be empathetic and reassuring.
`
    : ""
}

CONVERSATION CONTEXT:
${messages
  .slice(-3)
  .map((m) => `${m.role}: ${m.content}`)
  .join("\n")}`,
    messages: coreMessages,
    tools: {
      searchFAQ: {
        description: "Search the FAQ database for relevant answers",
        parameters: z.object({
          query: z.string().describe("The search query for FAQs"),
        }),
        execute: async ({ query }) => {
          const result = await findRelevantFAQ({ query });
          if (result && result.faq) {
            return {
              found: true,
              question: result.faq.question,
              answer: result.adaptedAnswer || result.faq.answer,
              confidence: result.confidence,
            };
          }
          return { found: false };
        },
      },
      escalateToHuman: {
        description: "Escalate the conversation to a human support agent",
        parameters: z.object({
          reason: z.string().describe("Reason for escalation"),
          priority: z
            .enum(["low", "medium", "high", "urgent"])
            .describe("Priority level"),
        }),
        execute: async ({ reason, priority }) => {
          await createEscalation({
            chatId: id,
            reason,
            priority,
          });

          await updateChatSession({
            id,
            sessionStatus: "escalated",
            escalationReason: reason,
          });

          return {
            escalated: true,
            message:
              "I've connected you with our support team. A human agent will assist you shortly. Average wait time: 5-10 minutes.",
          };
        },
      },
      provideSupportResource: {
        description: "Provide links to help articles or resources",
        parameters: z.object({
          topic: z.string().describe("The topic to provide resources for"),
        }),
        execute: async ({ topic }) => {
          // In production, this would query a real knowledge base
          return {
            resources: [
              {
                title: `Guide: ${topic}`,
                url: `/help/${topic.toLowerCase().replace(/ /g, "-")}`,
              },
            ],
            message: `I've found some helpful resources about ${topic}.`,
          };
        },
      },
    },
    onFinish: async ({ responseMessages }) => {
      // onFinish handler code removed for cleanup after tool removal
    },
    experimental_telemetry: {
      isEnabled: true,
      functionId: "customer-support-chat",
    },
  });

  return result.toDataStreamResponse({});
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return new Response("Not Found", { status: 404 });
  }

  const session = await auth();

  if (!session || !session.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  // ...existing code for DELETE...
}
