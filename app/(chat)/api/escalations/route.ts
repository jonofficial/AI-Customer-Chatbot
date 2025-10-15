import { NextRequest } from "next/server";
import { auth } from "@/app/(auth)/auth";


import {
  getAllEscalations,
  getEscalationsByChatId,
  updateEscalation,
  createEscalation,
} from "@/db/queries";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const chatId = searchParams.get("chatId");

  try {
    let escalations;

    if (chatId) {
      escalations = await getEscalationsByChatId(chatId);
    } else {
      escalations = await getAllEscalations();
    }

    return Response.json({ escalations, count: escalations.length });
  } catch (error) {
    console.error("Error fetching escalations:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const { chatId, reason, priority } = body;

    if (!chatId || !reason) {
      return new Response("Missing required fields", { status: 400 });
    }

    await createEscalation({
      chatId,
      reason,
      priority,
    });

    return Response.json({
      success: true,
      message: "Escalation created successfully",
    });
  } catch (error) {
    console.error("Error creating escalation:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status, assignedTo, notes, resolvedAt } = body;

    if (!id) {
      return new Response("Missing escalation ID", { status: 400 });
    }

    await updateEscalation({
      id,
      status,
      assignedTo,
      notes,
      resolvedAt: resolvedAt ? new Date(resolvedAt) : undefined,
    });

    return Response.json({
      success: true,
      message: "Escalation updated successfully",
    });
  } catch (error) {
    console.error("Error updating escalation:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
