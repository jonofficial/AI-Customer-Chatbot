import "server-only";

import { genSaltSync, hashSync } from "bcrypt-ts";
import { desc, eq, sql, or, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { user, chat, User, faq, FAQ, escalation, Escalation } from "./schema";

// Optionally, if not using email/pass login, you can
// use the Drizzle adapter for Auth.js / NextAuth
// https://authjs.dev/reference/adapter/drizzle
let client = postgres(process.env.POSTGRES_URL!);
let db = drizzle(client);

export async function getUser(email: string): Promise<Array<User>> {
  try {
    return await db.select().from(user).where(eq(user.email, email));
  } catch (error) {
    console.error("Failed to get user from database");
    throw error;
  }
}

export async function createUser(email: string, password: string) {
  let salt = genSaltSync(10);
  let hash = hashSync(password, salt);

  try {
    return await db.insert(user).values({ email, password: hash });
  } catch (error) {
    console.error("Failed to create user in database");
    throw error;
  }
}

export async function saveChat({
  id,
  messages,
  userId,
}: {
  id: string;
  messages: any;
  userId: string;
}) {
  try {
    const selectedChats = await db.select().from(chat).where(eq(chat.id, id));

    if (selectedChats.length > 0) {
      return await db
        .update(chat)
        .set({
          messages: JSON.stringify(messages),
        })
        .where(eq(chat.id, id));
    }

    return await db.insert(chat).values({
      id,
      createdAt: new Date(),
      messages: JSON.stringify(messages),
      userId,
      sessionStatus: "active",
    });
  } catch (error) {
    console.error("Failed to save chat in database");
    throw error;
  }
}

export async function updateChatSession({
  id,
  sessionStatus,
  escalationReason,
  summary,
  sentiment,
}: {
  id: string;
  sessionStatus?: string;
  escalationReason?: string;
  summary?: string;
  sentiment?: string;
}) {
  try {
    return await db
      .update(chat)
      .set({
        sessionStatus,
        escalationReason,
        summary,
        sentiment,
      })
      .where(eq(chat.id, id));
  } catch (error) {
    console.error("Failed to update chat session");
    throw error;
  }
}

export async function deleteChatById({ id }: { id: string }) {
  try {
    return await db.delete(chat).where(eq(chat.id, id));
  } catch (error) {
    console.error("Failed to delete chat by id from database");
    throw error;
  }
}

export async function getChatsByUserId({ id }: { id: string }) {
  try {
    return await db
      .select()
      .from(chat)
      .where(eq(chat.userId, id))
      .orderBy(desc(chat.createdAt));
  } catch (error) {
    console.error("Failed to get chats by user from database");
    throw error;
  }
}

export async function getChatById({ id }: { id: string }) {
  try {
    const [selectedChat] = await db.select().from(chat).where(eq(chat.id, id));
    return selectedChat;
  } catch (error) {
    console.error("Failed to get chat by id from database");
    throw error;
  }
}

// FAQ Functions
export async function getAllFAQs() {
  try {
    return await db.select().from(faq).orderBy(desc(faq.usageCount));
  } catch (error) {
    console.error("Failed to get FAQs from database");
    throw error;
  }
}

export async function getFAQByCategory(category: string) {
  try {
    return await db.select().from(faq).where(eq(faq.category, category));
  } catch (error) {
    console.error("Failed to get FAQs by category");
    throw error;
  }
}

export async function searchFAQs(query: string): Promise<Array<FAQ>> {
  try {
    const searchTerm = `%${query.toLowerCase()}%`;
    return await db
      .select()
      .from(faq)
      .where(
        or(
          sql`LOWER(${faq.question}) LIKE ${searchTerm}`,
          sql`LOWER(${faq.answer}) LIKE ${searchTerm}`
        )
      )
      .limit(5);
  } catch (error) {
    console.error("Failed to search FAQs");
    throw error;
  }
}

export async function incrementFAQUsage(id: string) {
  try {
    return await db
      .update(faq)
      .set({
        usageCount: sql`${faq.usageCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(faq.id, id));
  } catch (error) {
    console.error("Failed to increment FAQ usage");
    throw error;
  }
}

export async function createFAQ({
  question,
  answer,
  category,
  keywords,
}: {
  question: string;
  answer: string;
  category: string;
  keywords?: string[];
}) {
  try {
    return await db.insert(faq).values({
      question,
      answer,
      category,
      keywords: keywords ? JSON.stringify(keywords) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error("Failed to create FAQ");
    throw error;
  }
}

// Escalation Functions
export async function createEscalation({
  chatId,
  reason,
  priority,
}: {
  chatId: string;
  reason: string;
  priority?: string;
}) {
  try {
    return await db.insert(escalation).values({
      chatId,
      reason,
      priority: priority || "medium",
      status: "pending",
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Failed to create escalation");
    throw error;
  }
}

export async function getEscalationsByChatId(chatId: string) {
  try {
    return await db
      .select()
      .from(escalation)
      .where(eq(escalation.chatId, chatId));
  } catch (error) {
    console.error("Failed to get escalations");
    throw error;
  }
}

export async function updateEscalation({
  id,
  status,
  assignedTo,
  notes,
  resolvedAt,
}: {
  id: string;
  status?: string;
  assignedTo?: string;
  notes?: string;
  resolvedAt?: Date;
}) {
  try {
    return await db
      .update(escalation)
      .set({
        status,
        assignedTo,
        notes,
        resolvedAt,
      })
      .where(eq(escalation.id, id));
  } catch (error) {
    console.error("Failed to update escalation");
    throw error;
  }
}

export async function getAllEscalations() {
  try {
    return await db
      .select()
      .from(escalation)
      .orderBy(desc(escalation.createdAt));
  } catch (error) {
    console.error("Failed to get all escalations");
    throw error;
  }
}
