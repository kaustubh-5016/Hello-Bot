import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  checkInTime: timestamp("check_in_time", { withTimezone: true }).notNull().defaultNow(),
  slot: integer("slot").notNull(),
  note: text("note"),
});

export const insertAttendanceSchema = createInsertSchema(attendanceTable).omit({ id: true, checkInTime: true });
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendanceTable.$inferSelect;
