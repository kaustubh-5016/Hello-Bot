import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, tasksTable } from "@workspace/db";
import {
  GetTasksQueryParams,
  GetTasksResponse,
  CreateTaskBody,
  UpdateTaskParams,
  UpdateTaskBody,
  UpdateTaskResponse,
  DeleteTaskParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

router.get("/tasks", async (req, res): Promise<void> => {
  const query = GetTasksQueryParams.safeParse(req.query);
  const date = query.success && query.data.date ? query.data.date : todayDate();

  let tasks = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.date, date))
    .orderBy(tasksTable.createdAt);

  if (query.success && query.data.category) {
    tasks = tasks.filter((t) => t.category === query.data.category);
  }
  if (query.success && query.data.tag) {
    tasks = tasks.filter((t) => t.tags.includes(query.data.tag!));
  }

  res.json(
    GetTasksResponse.parse(
      tasks.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        tags: t.tags ?? [],
      }))
    )
  );
});

router.post("/tasks", async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, date, priority, category, tags, deadline, isPinned, isFrogTask, isMIT, notes } = parsed.data;

  const [task] = await db
    .insert(tasksTable)
    .values({
      title,
      date: date ?? todayDate(),
      priority: priority ?? "medium",
      category: category ?? "General",
      tags: tags ?? [],
      deadline: deadline ?? null,
      isPinned: isPinned ?? false,
      isFrogTask: isFrogTask ?? false,
      isMIT: isMIT ?? false,
      notes: notes ?? null,
    })
    .returning();

  res.status(201).json({
    ...task,
    createdAt: task.createdAt.toISOString(),
    tags: task.tags ?? [],
  });
});

router.patch("/tasks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateTaskParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  const data = parsed.data;
  if (data.title !== undefined) updates.title = data.title;
  if (data.completed !== undefined) updates.completed = data.completed;
  if (data.priority !== undefined) updates.priority = data.priority;
  if (data.category !== undefined) updates.category = data.category;
  if (data.tags !== undefined) updates.tags = data.tags;
  if (data.deadline !== undefined) updates.deadline = data.deadline;
  if (data.isPinned !== undefined) updates.isPinned = data.isPinned;
  if (data.isFrogTask !== undefined) updates.isFrogTask = data.isFrogTask;
  if (data.isMIT !== undefined) updates.isMIT = data.isMIT;
  if (data.notes !== undefined) updates.notes = data.notes;

  const [task] = await db
    .update(tasksTable)
    .set(updates)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(
    UpdateTaskResponse.parse({
      ...task,
      createdAt: task.createdAt.toISOString(),
      tags: task.tags ?? [],
    })
  );
});

router.delete("/tasks/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteTaskParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .delete(tasksTable)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
