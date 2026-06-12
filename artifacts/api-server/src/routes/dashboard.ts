import { Router, type IRouter } from "express";
import { eq, count, and } from "drizzle-orm";
import {
  db,
  mattersTable,
  documentsTable,
  riskFlagsTable,
  researchQueriesTable,
  dueDiligenceRoomsTable,
  activityLogTable,
} from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [totalMattersResult] = await db.select({ count: count() }).from(mattersTable);
  const [activeMattersResult] = await db.select({ count: count() }).from(mattersTable).where(eq(mattersTable.status, "active"));
  const [totalDocsResult] = await db.select({ count: count() }).from(documentsTable);
  const [analyzedDocsResult] = await db.select({ count: count() }).from(documentsTable).where(eq(documentsTable.status, "analyzed"));
  const [openFlagsResult] = await db.select({ count: count() }).from(riskFlagsTable);
  const [criticalFlagsResult] = await db.select({ count: count() }).from(riskFlagsTable).where(eq(riskFlagsTable.severity, "critical"));
  const [ddRoomsResult] = await db.select({ count: count() }).from(dueDiligenceRoomsTable);
  const [researchResult] = await db.select({ count: count() }).from(researchQueriesTable);

  res.json({
    totalMatters: totalMattersResult.count,
    activeMatters: activeMattersResult.count,
    totalDocuments: totalDocsResult.count,
    documentsAnalyzed: analyzedDocsResult.count,
    openRiskFlags: openFlagsResult.count,
    criticalFlags: criticalFlagsResult.count,
    dueDiligenceRooms: ddRoomsResult.count,
    researchQueries: researchResult.count,
  });
});

router.get("/dashboard/activity", async (_req, res): Promise<void> => {
  const activities = await db
    .select()
    .from(activityLogTable)
    .orderBy(activityLogTable.createdAt)
    .limit(20);

  res.json(
    activities.reverse().map((a) => ({
      id: a.id,
      type: a.type,
      description: a.description,
      matterName: a.matterName ?? null,
      documentName: a.documentName ?? null,
      severity: a.severity ?? null,
      createdAt: a.createdAt.toISOString(),
    }))
  );
});

router.get("/dashboard/risk-summary", async (_req, res): Promise<void> => {
  const allFlags = await db.select({ severity: riskFlagsTable.severity, type: riskFlagsTable.type }).from(riskFlagsTable);

  const critical = allFlags.filter((f) => f.severity === "critical").length;
  const warning = allFlags.filter((f) => f.severity === "warning").length;
  const info = allFlags.filter((f) => f.severity === "info").length;

  const typeMap = new Map<string, number>();
  for (const flag of allFlags) {
    typeMap.set(flag.type, (typeMap.get(flag.type) ?? 0) + 1);
  }

  const byType = Array.from(typeMap.entries()).map(([type, flagCount]) => ({ type, count: flagCount }));

  res.json({ critical, warning, info, byType });
});

router.get("/risk-flags", async (_req, res): Promise<void> => {
  const flags = await db.select().from(riskFlagsTable);

  const result = await Promise.all(
    flags.map(async (f) => {
      const [doc] = await db.select({ name: documentsTable.name, matterId: documentsTable.matterId }).from(documentsTable).where(eq(documentsTable.id, f.documentId));
      let matterName: string | null = null;
      if (doc?.matterId) {
        const [matter] = await db.select({ name: mattersTable.name }).from(mattersTable).where(eq(mattersTable.id, doc.matterId));
        matterName = matter?.name ?? null;
      }
      return {
        id: f.id,
        documentId: f.documentId,
        documentName: doc?.name ?? null,
        matterName,
        severity: f.severity,
        type: f.type,
        description: f.description,
        clauseText: f.clauseText ?? null,
        recommendation: f.recommendation ?? null,
      };
    })
  );

  res.json(result);
});

export default router;
