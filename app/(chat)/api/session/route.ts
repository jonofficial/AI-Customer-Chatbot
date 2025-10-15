import { NextRequest } from "next/server";

import { generateConversationSummary } from "@/ai/actions";
import { auth } from "@/app/(auth)/auth";
import { getChatById, updateChatSession, getChatsByUserId } from "@/db/queries";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session || !session.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const chatId = searchParams.get("chatId");

  try {
    if (chatId) {
      // Get specific chat session
      const chat = await getChatById({ id: chatId });

      if (!chat) {
        return new Response("Chat not found", { status: 404 });
      }

      if (chat.userId !== session.user.id) {
        return new Response("Unauthorized", { status: 401 });
      }

      return Response.json({
        chatId: chat.id,
        sessionStatus: chat.sessionStatus,
        escalationReason: chat.escalationReason,
        summary: chat.summary,
        sentiment: chat.sentiment,
        createdAt: chat.createdAt,
        messageCount: JSON.parse(chat.messages as string).length,
      });
    } else {
      // Get all chat sessions for user
      const chats = await getChatsByUserId({ id: session.user.id });

      const sessions = chats.map((chat) => ({
        chatId: chat.id,
        sessionStatus: chat.sessionStatus,
        escalationReason: chat.escalationReason,
        summary: chat.summary,
        sentiment: chat.sentiment,
        createdAt: chat.createdAt,
        messageCount: JSON.parse(chat.messages as string).length,
      }));

      return Response.json({ sessions, count: sessions.length });
    }
  } catch (error) {
    console.error("Error fetching session:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await auth();

  if (!session || !session.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      chatId,
      sessionStatus,
      escalationReason,
      sentiment,
      generateSummary,
    } = body;

    if (!chatId) {
      return new Response("Missing chat ID", { status: 400 });
    }

    // Verify ownership
    const chat = await getChatById({ id: chatId });
    if (!chat || chat.userId !== session.user.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    let summary = body.summary;

    // Generate summary if requested
    if (generateSummary) {
      const messages = JSON.parse(chat.messages as string);
      summary = await generateConversationSummary({
        messages: messages.map((m: any) => ({
          role: m.role,
          content:
            typeof m.content === "string"
              ? m.content
              : JSON.stringify(m.content),
        })),
      });
    }

    await updateChatSession({
      id: chatId,
      sessionStatus,
      escalationReason,
      summary,
      sentiment,
    });

    return Response.json({
      success: true,
      message: "Session updated successfully",
      summary,
    });
  } catch (error) {
    console.error("Error updating session:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
