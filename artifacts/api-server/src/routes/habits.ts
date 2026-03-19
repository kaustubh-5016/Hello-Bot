import { Router, type IRouter } from "express";
import { eq, and, gte, lte } from "drizzle-orm";
import { db, habitsTable, habitCompletionsTable } from "@workspace/db";
import {
  GetHabitsQueryParams,
  GetHabitsResponse,
  CreateHabitBody,
  UpdateHabitParams,
  UpdateHabitBody,
  UpdateHabitResponse,
  DeleteHabitParams,
  ToggleHabitCompleteParams,
  ToggleHabitCompleteBody,
  ToggleHabitCompleteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

async function getHabitStreak(habitId: number, date: string): Promise<number> {
  const completions = await db
    .select()
    .from(habitCompletionsTable)
    .where(eq(habitCompletionsTable.habitId, habitId));

  const completedDates = new Set(completions.map((c) => c.date));

  let streak = 0;
  const d = new Date(date);

  while (true) {
    const dateStr = d.toISOString().slice(0, 10);
    if (!completedDates.has(dateStr)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }

  return streak;
}

async function habitWithStatus(habit: typeof habitsTable.$inferSelect, date: string) {
  const completions = await db
    .select()
    .from(habitCompletionsTable)
    .where(and(eq(habitCompletionsTable.habitId, habit.id), eq(habitCompletionsTable.date, date)));

  const streak = await getHabitStreak(habit.id, date);

  return {
    ...habit,
    createdAt: habit.createdAt.toISOString(),
    completedToday: completions.length > 0,
    streak,
  };
}

router.get("/habits", async (req, res): Promise<void> => {
  const query = GetHabitsQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : todayDate();

  const habits = await db.select().from(habitsTable).where(eq(habitsTable.active, true)).orderBy(habitsTable.createdAt);

  const result = await Promise.all(habits.map((h) => habitWithStatus(h, date)));
  res.json(GetHabitsResponse.parse(result));
});

router.post("/habits", async (req, res): Promise<void> => {
  const parsed = CreateHabitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [habit] = await db
    .insert(habitsTable)
    .values({
      name: parsed.data.name,
      icon: parsed.data.icon ?? "✓",
      color: parsed.data.color ?? "#6366f1",
    })
    .returning();

  res.status(201).json({
    ...habit,
    createdAt: habit.createdAt.toISOString(),
    completedToday: false,
    streak: 0,
  });
});

router.patch("/habits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateHabitParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateHabitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.icon !== undefined) updates.icon = parsed.data.icon;
  if (parsed.data.color !== undefined) updates.color = parsed.data.color;
  if (parsed.data.active !== undefined) updates.active = parsed.data.active;

  const [habit] = await db
    .update(habitsTable)
    .set(updates)
    .where(eq(habitsTable.id, params.data.id))
    .returning();

  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }

  const withStatus = await habitWithStatus(habit, todayDate());
  res.json(UpdateHabitResponse.parse(withStatus));
});

router.delete("/habits/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteHabitParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [habit] = await db.delete(habitsTable).where(eq(habitsTable.id, params.data.id)).returning();
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/habits/:id/complete", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ToggleHabitCompleteParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ToggleHabitCompleteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const date = parsed.data.date ?? todayDate();

  const existing = await db
    .select()
    .from(habitCompletionsTable)
    .where(and(eq(habitCompletionsTable.habitId, params.data.id), eq(habitCompletionsTable.date, date)));

  if (parsed.data.completed && existing.length === 0) {
    await db.insert(habitCompletionsTable).values({ habitId: params.data.id, date });
  } else if (!parsed.data.completed && existing.length > 0) {
    await db.delete(habitCompletionsTable)
      .where(and(eq(habitCompletionsTable.habitId, params.data.id), eq(habitCompletionsTable.date, date)));
  }

  const [habit] = await db.select().from(habitsTable).where(eq(habitsTable.id, params.data.id));
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }

  const withStatus = await habitWithStatus(habit, date);
  res.json(ToggleHabitCompleteResponse.parse(withStatus));
});

export default router;
