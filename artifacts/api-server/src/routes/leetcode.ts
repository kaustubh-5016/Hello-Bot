import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, leetcodeTable, leetcodeStreaksTable } from "@workspace/db";
import {
  GetLeetcodeQueryParams,
  GetLeetcodeResponse,
  SaveLeetcodeBody,
  SaveLeetcodeResponse,
  GetLeetcodeStreakResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

async function getOrCreateStreak() {
  const rows = await db.select().from(leetcodeStreaksTable);
  if (rows[0]) return rows[0];

  const [row] = await db.insert(leetcodeStreaksTable).values({}).returning();
  return row;
}

async function recalcStreak(solvedDate: string, currentStreak: number, lastSolvedDate: string | null, longestStreak: number) {
  let newStreak = currentStreak;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (!lastSolvedDate) {
    newStreak = 1;
  } else if (lastSolvedDate === yesterdayStr || lastSolvedDate === solvedDate) {
    newStreak = lastSolvedDate === solvedDate ? currentStreak : currentStreak + 1;
  } else {
    newStreak = 1;
  }

  const newLongest = Math.max(longestStreak, newStreak);

  const rows = await db.select().from(leetcodeStreaksTable);
  if (rows[0]) {
    await db.update(leetcodeStreaksTable)
      .set({ currentStreak: newStreak, longestStreak: newLongest, lastSolvedDate: solvedDate, updatedAt: new Date() })
      .where(eq(leetcodeStreaksTable.id, rows[0].id));
  } else {
    await db.insert(leetcodeStreaksTable).values({ currentStreak: newStreak, longestStreak: newLongest, lastSolvedDate: solvedDate });
  }

  return { currentStreak: newStreak, longestStreak: newLongest, lastSolvedDate: solvedDate };
}

router.get("/leetcode", async (req, res): Promise<void> => {
  const query = GetLeetcodeQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : todayDate();

  const entries = await db.select().from(leetcodeTable).where(eq(leetcodeTable.date, date));
  const streak = await getOrCreateStreak();

  const entry = entries[0] ?? null;

  res.json(
    GetLeetcodeResponse.parse({
      entry: entry ? { ...entry, createdAt: entry.createdAt.toISOString() } : null,
      streak: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastSolvedDate: streak.lastSolvedDate ?? null,
      },
    })
  );
});

router.post("/leetcode", async (req, res): Promise<void> => {
  const parsed = SaveLeetcodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const date = parsed.data.date ?? todayDate();
  const existing = await db.select().from(leetcodeTable).where(eq(leetcodeTable.date, date));

  let entry;
  const values = {
    date,
    questionName: parsed.data.questionName ?? null,
    questionLink: parsed.data.questionLink ?? null,
    difficulty: parsed.data.difficulty ?? "medium",
    solved: parsed.data.solved ?? false,
    notes: parsed.data.notes ?? null,
  };

  if (existing[0]) {
    const [updated] = await db
      .update(leetcodeTable)
      .set(values)
      .where(eq(leetcodeTable.id, existing[0].id))
      .returning();
    entry = updated;
  } else {
    const [created] = await db.insert(leetcodeTable).values(values).returning();
    entry = created;
  }

  let streak = await getOrCreateStreak();

  if (entry.solved) {
    const updated = await recalcStreak(date, streak.currentStreak, streak.lastSolvedDate, streak.longestStreak);
    streak = { ...streak, ...updated };
  }

  res.json(
    SaveLeetcodeResponse.parse({
      entry: { ...entry, createdAt: entry.createdAt.toISOString() },
      streak: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastSolvedDate: streak.lastSolvedDate ?? null,
      },
    })
  );
});

router.get("/leetcode/streak", async (_req, res): Promise<void> => {
  const streak = await getOrCreateStreak();

  res.json(
    GetLeetcodeStreakResponse.parse({
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastSolvedDate: streak.lastSolvedDate ?? null,
    })
  );
});

export default router;
