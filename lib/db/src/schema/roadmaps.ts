import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roadmapsTable = pgTable("roadmaps", {
  id: serial("id").primaryKey(),
  skillName: text("skill_name").notNull(),
  description: text("description"),
  targetDate: text("target_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const roadmapStepsTable = pgTable("roadmap_steps", {
  id: serial("id").primaryKey(),
  roadmapId: integer("roadmap_id").notNull().references(() => roadmapsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  stepOrder: integer("step_order").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  resources: text("resources"),
});

export const quizQuestionsTable = pgTable("quiz_questions", {
  id: serial("id").primaryKey(),
  roadmapId: integer("roadmap_id").notNull().references(() => roadmapsTable.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  options: jsonb("options").notNull().$type<string[]>(),
  correctAnswer: integer("correct_answer").notNull(),
  explanation: text("explanation"),
});

export const quizAttemptsTable = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  roadmapId: integer("roadmap_id").notNull().references(() => roadmapsTable.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  takenAt: timestamp("taken_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRoadmapSchema = createInsertSchema(roadmapsTable).omit({ id: true, createdAt: true });
export type InsertRoadmap = z.infer<typeof insertRoadmapSchema>;
export type Roadmap = typeof roadmapsTable.$inferSelect;

export const insertRoadmapStepSchema = createInsertSchema(roadmapStepsTable).omit({ id: true });
export type InsertRoadmapStep = z.infer<typeof insertRoadmapStepSchema>;
export type RoadmapStep = typeof roadmapStepsTable.$inferSelect;

export const insertQuizAttemptSchema = createInsertSchema(quizAttemptsTable).omit({ id: true, takenAt: true });
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type QuizAttempt = typeof quizAttemptsTable.$inferSelect;
