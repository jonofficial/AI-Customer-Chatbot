import { Message } from "ai";
import { InferSelectModel } from "drizzle-orm";
import {
  pgTable,
  varchar,
  timestamp,
  json,
  uuid,
  boolean,
  text,
  integer,
} from "drizzle-orm/pg-core";

export const user = pgTable("User", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  email: varchar("email", { length: 64 }).notNull(),
  password: varchar("password", { length: 64 }),
});

export type User = InferSelectModel<typeof user>;

export const chat = pgTable("Chat", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  createdAt: timestamp("createdAt").notNull(),
  messages: json("messages").notNull(),
  userId: uuid("userId")
    .notNull()
    .references(() => user.id),
  sessionStatus: varchar("sessionStatus", { length: 20 }).default("active"), // active, escalated, resolved
  escalationReason: text("escalationReason"),
  summary: text("summary"),
  sentiment: varchar("sentiment", { length: 20 }), // positive, neutral, negative
});

export type Chat = Omit<InferSelectModel<typeof chat>, "messages"> & {
  messages: Array<Message>;
};

// FAQ table for storing frequently asked questions
export const faq = pgTable("FAQ", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  keywords: json("keywords"), // Array of keywords for better matching
  usageCount: integer("usageCount").default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export type FAQ = InferSelectModel<typeof faq>;

// Escalation table for tracking escalated support cases
export const escalation = pgTable("Escalation", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  chatId: uuid("chatId")
    .notNull()
    .references(() => chat.id),
  reason: text("reason").notNull(),
  status: varchar("status", { length: 20 }).default("pending"), // pending, in-progress, resolved
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high, urgent
  assignedTo: varchar("assignedTo", { length: 100 }),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  resolvedAt: timestamp("resolvedAt"),
  notes: text("notes"),
});

export type Escalation = InferSelectModel<typeof escalation>;
