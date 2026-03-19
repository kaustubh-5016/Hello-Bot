import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, roadmapsTable, roadmapStepsTable, quizQuestionsTable, quizAttemptsTable } from "@workspace/db";
import {
  GetRoadmapParams,
  GetRoadmapResponse,
  GetRoadmapsResponse,
  CreateRoadmapBody,
  DeleteRoadmapParams,
  GenerateRoadmapParams,
  GenerateRoadmapResponse,
  UpdateRoadmapStepParams,
  UpdateRoadmapStepBody,
  UpdateRoadmapStepResponse,
  GetQuizQuestionsParams,
  GetQuizQuestionsResponse,
  GenerateQuizParams,
  GenerateQuizResponse,
  SubmitQuizAttemptParams,
  SubmitQuizAttemptBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

async function getRoadmapWithDetails(id: number) {
  const roadmap = await db.select().from(roadmapsTable).where(eq(roadmapsTable.id, id));
  if (!roadmap[0]) return null;

  const steps = await db
    .select()
    .from(roadmapStepsTable)
    .where(eq(roadmapStepsTable.roadmapId, id))
    .orderBy(roadmapStepsTable.stepOrder);

  const attempts = await db
    .select()
    .from(quizAttemptsTable)
    .where(eq(quizAttemptsTable.roadmapId, id))
    .orderBy(quizAttemptsTable.takenAt);

  return {
    ...roadmap[0],
    createdAt: roadmap[0].createdAt.toISOString(),
    steps,
    quizAttempts: attempts.map((a) => ({ ...a, takenAt: a.takenAt.toISOString() })),
  };
}

router.get("/roadmaps", async (_req, res): Promise<void> => {
  const roadmaps = await db.select().from(roadmapsTable).orderBy(roadmapsTable.createdAt);

  const result = await Promise.all(
    roadmaps.map(async (r) => {
      const steps = await db.select().from(roadmapStepsTable).where(eq(roadmapStepsTable.roadmapId, r.id));
      const attempts = await db.select().from(quizAttemptsTable).where(eq(quizAttemptsTable.roadmapId, r.id));
      return {
        ...r,
        createdAt: r.createdAt.toISOString(),
        steps,
        quizAttempts: attempts.map((a) => ({ ...a, takenAt: a.takenAt.toISOString() })),
      };
    })
  );

  res.json(GetRoadmapsResponse.parse(result));
});

router.post("/roadmaps", async (req, res): Promise<void> => {
  const parsed = CreateRoadmapBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [roadmap] = await db
    .insert(roadmapsTable)
    .values({
      skillName: parsed.data.skillName,
      description: parsed.data.description ?? null,
      targetDate: parsed.data.targetDate ?? null,
    })
    .returning();

  res.status(201).json(
    GetRoadmapResponse.parse({
      ...roadmap,
      createdAt: roadmap.createdAt.toISOString(),
      steps: [],
      quizAttempts: [],
    })
  );
});

router.get("/roadmaps/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetRoadmapParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const data = await getRoadmapWithDetails(params.data.id);
  if (!data) {
    res.status(404).json({ error: "Roadmap not found" });
    return;
  }

  res.json(GetRoadmapResponse.parse(data));
});

router.delete("/roadmaps/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteRoadmapParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(roadmapsTable).where(eq(roadmapsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Roadmap not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/roadmaps/:id/generate", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GenerateRoadmapParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [roadmap] = await db.select().from(roadmapsTable).where(eq(roadmapsTable.id, params.data.id));
  if (!roadmap) {
    res.status(404).json({ error: "Roadmap not found" });
    return;
  }

  const prompt = `Create a detailed, structured learning roadmap for: "${roadmap.skillName}"
${roadmap.description ? `Context: ${roadmap.description}` : ""}

Generate 8-12 learning steps ordered from beginner to advanced. Each step should be actionable and specific.

Respond with ONLY a valid JSON array, no markdown, no explanation:
[
  {
    "title": "Step title",
    "description": "What to learn and why (2-3 sentences)",
    "resources": "Key resource or tool to use (book, website, tool name)"
  }
]`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = completion.choices[0]?.message?.content ?? "[]";
  let steps: Array<{ title: string; description: string; resources: string }> = [];

  try {
    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
    steps = JSON.parse(cleaned);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  await db.delete(roadmapStepsTable).where(eq(roadmapStepsTable.roadmapId, params.data.id));

  await db.insert(roadmapStepsTable).values(
    steps.map((s, idx) => ({
      roadmapId: params.data.id,
      title: s.title,
      description: s.description,
      stepOrder: idx,
      resources: s.resources,
    }))
  );

  const data = await getRoadmapWithDetails(params.data.id);
  res.json(GenerateRoadmapResponse.parse(data));
});

router.patch("/roadmaps/:id/steps/:stepId", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const rawStepId = Array.isArray(req.params.stepId) ? req.params.stepId[0] : req.params.stepId;

  const params = UpdateRoadmapStepParams.safeParse({ id: rawId, stepId: rawStepId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateRoadmapStepBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.completed !== undefined) updates.completed = parsed.data.completed;
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.resources !== undefined) updates.resources = parsed.data.resources;

  const [step] = await db
    .update(roadmapStepsTable)
    .set(updates)
    .where(
      and(
        eq(roadmapStepsTable.id, params.data.stepId),
        eq(roadmapStepsTable.roadmapId, params.data.id)
      )
    )
    .returning();

  if (!step) {
    res.status(404).json({ error: "Step not found" });
    return;
  }

  res.json(UpdateRoadmapStepResponse.parse(step));
});

router.get("/roadmaps/:id/quiz", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetQuizQuestionsParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const questions = await db
    .select()
    .from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.roadmapId, params.data.id));

  res.json(GetQuizQuestionsResponse.parse(questions));
});

router.post("/roadmaps/:id/quiz/generate", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GenerateQuizParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [roadmap] = await db.select().from(roadmapsTable).where(eq(roadmapsTable.id, params.data.id));
  if (!roadmap) {
    res.status(404).json({ error: "Roadmap not found" });
    return;
  }

  const steps = await db
    .select()
    .from(roadmapStepsTable)
    .where(eq(roadmapStepsTable.roadmapId, params.data.id))
    .orderBy(roadmapStepsTable.stepOrder);

  const stepsContext = steps.map((s, i) => `${i + 1}. ${s.title}: ${s.description}`).join("\n");

  const prompt = `Create 10 multiple-choice quiz questions to test knowledge of "${roadmap.skillName}".

Learning steps covered:
${stepsContext || "General knowledge of " + roadmap.skillName}

Generate questions that test understanding of core concepts. Mix easy, medium, and hard difficulty.

Respond with ONLY a valid JSON array, no markdown, no explanation:
[
  {
    "question": "The question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Brief explanation of why this answer is correct"
  }
]

correctAnswer is the 0-based index of the correct option.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = completion.choices[0]?.message?.content ?? "[]";
  let questions: Array<{ question: string; options: string[]; correctAnswer: number; explanation: string }> = [];

  try {
    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
    questions = JSON.parse(cleaned);
  } catch {
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  await db.delete(quizQuestionsTable).where(eq(quizQuestionsTable.roadmapId, params.data.id));

  await db.insert(quizQuestionsTable).values(
    questions.map((q) => ({
      roadmapId: params.data.id,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    }))
  );

  const saved = await db
    .select()
    .from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.roadmapId, params.data.id));

  res.json(GenerateQuizResponse.parse(saved));
});

router.post("/roadmaps/:id/quiz/attempt", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = SubmitQuizAttemptParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitQuizAttemptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [attempt] = await db
    .insert(quizAttemptsTable)
    .values({
      roadmapId: params.data.id,
      score: parsed.data.score,
      total: parsed.data.total,
    })
    .returning();

  res.status(201).json({
    ...attempt,
    takenAt: attempt.takenAt.toISOString(),
  });
});

export default router;
