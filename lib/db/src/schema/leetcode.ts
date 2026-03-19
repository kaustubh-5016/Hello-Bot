import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const leetcodeTable = pgTable("leetcode_entries", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  questionName: text("question_name"),
  questionLink: text("question_link"),
  difficulty: text("difficulty").notNull().default("medium"),
  solved: boolean("solved").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const leetcodeStreaksTable = pgTable("leetcode_streaks", {
  id: serial("id").primaryKey(),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastSolvedDate: text("last_solved_date"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLeetcodeSchema = createInsertSchema(leetcodeTable).omit({ id: true, createdAt: true });
export type InsertLeetcode = z.infer<typeof insertLeetcodeSchema>;
export type LeetcodeEntry = typeof leetcodeTable.$inferSelect;
