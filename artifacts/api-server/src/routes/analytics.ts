import { Router, type IRouter } from "express";
import { eq, gte, lte, and } from "drizzle-orm";
import { db, tasksTable, leetcodeTable, leetcodeStreaksTable, habitsTable, habitCompletionsTable, attendanceTable } from "@workspace/db";
import { GetWeeklyAnalyticsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function getWeekRange() {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(today.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    start: monday.toISOString().slice(0, 10),
    end: sunday.toISOString().slice(0, 10),
  };
}

router.get("/analytics/weekly", async (_req, res): Promise<void> => {
  const { start, end } = getWeekRange();

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(gte(tasksTable.date, start), lte(tasksTable.date, end)));

  const tasksCompleted = tasks.filter((t) => t.completed).length;
  const tasksPending = tasks.filter((t) => !t.completed).length;
  const frogTasksCompleted = tasks.filter((t) => t.isFrogTask && t.completed).length;
  const mitCompleted = tasks.filter((t) => t.isMIT && t.completed).length;

  const categoryMap: Record<string, { completed: number; total: number }> = {};
  for (const t of tasks) {
    const cat = t.category || "General";
    if (!categoryMap[cat]) categoryMap[cat] = { completed: 0, total: 0 };
    categoryMap[cat].total++;
    if (t.completed) categoryMap[cat].completed++;
  }
  const tasksByCategory = Object.entries(categoryMap).map(([category, stats]) => ({
    category,
    ...stats,
  }));

  const leetcodeEntries = await db
    .select()
    .from(leetcodeTable)
    .where(and(gte(leetcodeTable.date, start), lte(leetcodeTable.date, end)));
  const leetcodeSolvedCount = leetcodeEntries.filter((e) => e.solved).length;

  const streakRows = await db.select().from(leetcodeStreaksTable);
  const leetcodeStreak = streakRows[0]?.currentStreak ?? 0;

  const habits = await db.select().from(habitsTable).where(eq(habitsTable.active, true));
  const completions = await db
    .select()
    .from(habitCompletionsTable)
    .where(and(gte(habitCompletionsTable.date, start), lte(habitCompletionsTable.date, end)));

  const totalPossible = habits.length * 7;
  const habitCompletionRate = totalPossible > 0 ? completions.length / totalPossible : 0;

  const habitStats: Record<number, { name: string; icon: string; completedDays: number }> = {};
  for (const h of habits) {
    habitStats[h.id] = { name: h.name, icon: h.icon, completedDays: 0 };
  }
  for (const c of completions) {
    if (habitStats[c.habitId]) habitStats[c.habitId].completedDays++;
  }
  const topHabits = Object.values(habitStats)
    .sort((a, b) => b.completedDays - a.completedDays)
    .slice(0, 5);

  const attendanceRecords = await db
    .select()
    .from(attendanceTable)
    .where(and(gte(attendanceTable.date, start), lte(attendanceTable.date, end)));
  const attendanceDays = new Set(attendanceRecords.map((r) => r.date)).size;

  res.json(
    GetWeeklyAnalyticsResponse.parse({
      tasksCompleted,
      tasksPending,
      tasksByCategory,
      leetcodeSolvedCount,
      leetcodeStreak,
      habitCompletionRate,
      topHabits,
      attendanceDays,
      frogTasksCompleted,
      mitCompleted,
    })
  );
});

export default router;
