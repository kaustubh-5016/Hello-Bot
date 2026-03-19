import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, attendanceTable } from "@workspace/db";
import {
  GetAttendanceQueryParams,
  GetAttendanceResponse,
  RecordAttendanceBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

router.get("/attendance", async (req, res): Promise<void> => {
  const query = GetAttendanceQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : todayDate();

  const records = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.date, date))
    .orderBy(attendanceTable.checkInTime);

  res.json(
    GetAttendanceResponse.parse(
      records.map((r) => ({
        ...r,
        checkInTime: r.checkInTime.toISOString(),
        note: r.note ?? undefined,
      }))
    )
  );
});

router.post("/attendance", async (req, res): Promise<void> => {
  const parsed = RecordAttendanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { slot, note, date } = parsed.data;
  const recordDate = date ?? todayDate();

  const existing = await db
    .select()
    .from(attendanceTable)
    .where(
      and(
        eq(attendanceTable.date, recordDate),
        eq(attendanceTable.slot, slot)
      )
    );

  if (existing.length > 0) {
    res.status(400).json({ error: `Attendance slot ${slot} already recorded for today` });
    return;
  }

  const [record] = await db
    .insert(attendanceTable)
    .values({
      date: recordDate,
      slot,
      note: note ?? null,
    })
    .returning();

  res.status(201).json({
    ...record,
    checkInTime: record.checkInTime.toISOString(),
    note: record.note ?? undefined,
  });
});

export default router;
