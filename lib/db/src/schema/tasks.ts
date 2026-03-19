import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tasksTable = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  completed: boolean("completed").notNull().default(false),
  date: text("date").notNull(),
  priority: text("priority").notNull().default("medium"),
  category: text("category").notNull().default("General"),
  tags: text("tags").array().notNull().default([]),
  deadline: text("deadline"),
  isPinned: boolean("is_pinned").notNull().default(false),
  isFrogTask: boolean("is_frog_task").notNull().default(false),
  isMIT: boolean("is_mit").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasksTable).omit({ id: true, createdAt: true });
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasksTable.$inferSelect;
