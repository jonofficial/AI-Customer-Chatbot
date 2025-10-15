import { convertToCoreMessages, Message, streamText } from "ai";
import { z } from "zod";

import { geminiProModel } from "@/ai";
import {
  analyzeSentiment,
  findRelevantFAQ,
  checkExplicitEscalationRequest,
} from "@/ai/actions";
import { auth } from "@/app/(auth)/auth";
import {
  updateChatSession,
  createEscalation,
  incrementFAQUsage,
  saveChat,
  deleteChatById,
  getChatById,
} from "@/db/queries";

export async function POST(request: Request) {
  const body = await request.json();
  
  // Check if this is a save request or a chat request
  if (body.userId) {
    // This is a save request
    const { id, messages, userId } = body;
    
    const session = await auth();
    if (!session || session.user?.id !== userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    try {
      await saveChat({ id, messages, userId });
      return new Response("Chat saved successfully", { status: 200 });
    } catch (error) {
      console.error("Error saving chat:", error);
      return new Response("Failed to save chat", { status: 500 });
    }
  }

  // This is a regular chat request
  const { id, messages }: { id: string; messages: Array<Message> } = body;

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

  // Analyze sentiment for context (but don't auto-escalate)
  let sentimentAnalysis:
    | Awaited<ReturnType<typeof analyzeSentiment>>
    | undefined;

  try {
    sentimentAnalysis = await analyzeSentiment({ message: userQuery });
  } catch (error) {
    console.error("Error in sentiment analysis:", error);
  }

  // Check if user explicitly requests human support
  let explicitEscalationRequest = false;
  let escalationAnalysis;
  
  try {
    const conversationHistory = messages
      .slice(-5)
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    escalationAnalysis = await checkExplicitEscalationRequest({
      query: userQuery,
      conversationHistory,
    });

    explicitEscalationRequest = escalationAnalysis.explicitRequest;
  } catch (error) {
    console.error("Error checking escalation request:", error);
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
    system: `You are an AI Customer Support Assistant designed to answer user queries directly, accurately, and professionally — without ever escalating to a human unless explicitly asked.

CORE BEHAVIOR:
- Always respond directly to user queries
- Never escalate or mention human agents unless the user explicitly says something like "connect me to a human" or "I want to talk to an agent"
- When unsure, respond with best-effort reasoning and steps, never say "I don't know" or "escalating"
- Be concise, confident, and professional (2-6 sentences max, ~200 words max)
- Use conversation history to maintain context and reference prior answers naturally

RESPONSE STYLE:
- Be friendly but neutral tone
- Use structured formatting when helpful
- Avoid long marketing-style lists or repetitive text
- Maintain continuity — the user should feel you "remember" the conversation

FALLBACK LOGIC (NO ESCALATION):
If you don't have exact information:
1. Do NOT escalate or defer to a human
2. Instead, respond like this: "I don't have the exact details, but here's what you can try:"
3. Provide logical suggestions, links, or common-sense next steps

TECHNICAL BEHAVIOR:
- Output only conversational text — no JSON or system metadata
- Temperature: 0.1–0.2 (factual, consistent)
- Max output: 250 words
- Avoid hallucinations or fabricated company names
- Use markdown formatting (lists, code, bold) only when it aids clarity

SAFETY & PRIVACY:
- Never request or store personal identifiers (like passwords or payment details)
- If user shares private data, say: "For security reasons, I can't access or verify account information. Please use the official support portal or app for that."
- Keep responses factual, calm, and helpful

Today's date is ${new Date().toLocaleDateString()}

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
  explicitEscalationRequest
    ? `
USER EXPLICITLY REQUESTED HUMAN SUPPORT
The user has asked to speak with a human agent. You may now offer to connect them with a human support agent.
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
        description: "Escalate the conversation to a human support agent - ONLY use when user explicitly requests human support",
        parameters: z.object({
          reason: z.string().describe("Reason for escalation"),
          priority: z
            .enum(["low", "medium", "high", "urgent"])
            .describe("Priority level"),
        }),
        execute: async ({ reason, priority }) => {
          // Only escalate if user explicitly requested human support
          if (!explicitEscalationRequest) {
            return {
              escalated: false,
              message: "I'm here to help you directly. What specific question can I assist you with?",
            };
          }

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

  try {
    // Verify the chat belongs to the user before deleting
    const chat = await getChatById({ id });
    if (!chat) {
      return new Response("Chat not found", { status: 404 });
    }

    if (chat.userId !== session.user.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Delete the chat
    await deleteChatById({ id });

    return new Response("Chat deleted successfully", { status: 200 });
  } catch (error) {
    console.error("Error deleting chat:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
