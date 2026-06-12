import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, mattersTable, documentsTable, riskFlagsTable, activityLogTable } from "@workspace/db";
import {
  CreateMatterBody,
  GetMatterParams,
  UpdateMatterParams,
  UpdateMatterBody,
  DeleteMatterParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/matters", async (_req, res): Promise<void> => {
  const matters = await db.select().from(mattersTable).orderBy(mattersTable.createdAt);

  const result = await Promise.all(
    matters.map(async (m) => {
      const docs = await db.select({ id: documentsTable.id }).from(documentsTable).where(eq(documentsTable.matterId, m.id));
      const flags = await db
        .select({ id: riskFlagsTable.id })
        .from(riskFlagsTable)
        .innerJoin(documentsTable, eq(riskFlagsTable.documentId, documentsTable.id))
        .where(eq(documentsTable.matterId, m.id));
      return {
        ...m,
        createdAt: m.createdAt.toISOString(),
        description: m.description ?? null,
        documentCount: docs.length,
        riskFlagCount: flags.length,
      };
    })
  );

  res.json(result);
});

router.post("/matters", async (req, res): Promise<void> => {
  const parsed = CreateMatterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [matter] = await db.insert(mattersTable).values(parsed.data).returning();

  await db.insert(activityLogTable).values({
    type: "matter_created",
    description: `New matter "${matter.name}" created for ${matter.clientName}`,
    matterName: matter.name,
  });

  res.status(201).json({
    ...matter,
    createdAt: matter.createdAt.toISOString(),
    description: matter.description ?? null,
    documentCount: 0,
    riskFlagCount: 0,
  });
});

router.get("/matters/:matterId", async (req, res): Promise<void> => {
  const params = GetMatterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [matter] = await db.select().from(mattersTable).where(eq(mattersTable.id, params.data.matterId));
  if (!matter) {
    res.status(404).json({ error: "Matter not found" });
    return;
  }

  const docs = await db.select({ id: documentsTable.id }).from(documentsTable).where(eq(documentsTable.matterId, matter.id));
  const flags = await db
    .select({ id: riskFlagsTable.id })
    .from(riskFlagsTable)
    .innerJoin(documentsTable, eq(riskFlagsTable.documentId, documentsTable.id))
    .where(eq(documentsTable.matterId, matter.id));

  res.json({
    ...matter,
    createdAt: matter.createdAt.toISOString(),
    description: matter.description ?? null,
    documentCount: docs.length,
    riskFlagCount: flags.length,
  });
});

router.patch("/matters/:matterId", async (req, res): Promise<void> => {
  const params = UpdateMatterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateMatterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [matter] = await db
    .update(mattersTable)
    .set(parsed.data)
    .where(eq(mattersTable.id, params.data.matterId))
    .returning();

  if (!matter) {
    res.status(404).json({ error: "Matter not found" });
    return;
  }

  const docs = await db.select({ id: documentsTable.id }).from(documentsTable).where(eq(documentsTable.matterId, matter.id));
  const flags = await db
    .select({ id: riskFlagsTable.id })
    .from(riskFlagsTable)
    .innerJoin(documentsTable, eq(riskFlagsTable.documentId, documentsTable.id))
    .where(eq(documentsTable.matterId, matter.id));

  res.json({
    ...matter,
    createdAt: matter.createdAt.toISOString(),
    description: matter.description ?? null,
    documentCount: docs.length,
    riskFlagCount: flags.length,
  });
});

router.delete("/matters/:matterId", async (req, res): Promise<void> => {
  const params = DeleteMatterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [matter] = await db.delete(mattersTable).where(eq(mattersTable.id, params.data.matterId)).returning();
  if (!matter) {
    res.status(404).json({ error: "Matter not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
