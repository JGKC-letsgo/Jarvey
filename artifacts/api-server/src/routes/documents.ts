import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import {
  db,
  documentsTable,
  mattersTable,
  documentAnalysesTable,
  riskFlagsTable,
  playbookChecksTable,
  activityLogTable,
} from "@workspace/db";
import {
  CreateDocumentParams,
  CreateDocumentBody,
  GetDocumentParams,
  DeleteDocumentParams,
  AnalyzeDocumentParams,
  GetDocumentAnalysisParams,
  ListMatterDocumentsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/matters/:matterId/documents", async (req, res): Promise<void> => {
  const params = ListMatterDocumentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const docs = await db
    .select()
    .from(documentsTable)
    .where(eq(documentsTable.matterId, params.data.matterId))
    .orderBy(documentsTable.uploadedAt);

  res.json(
    docs.map((d) => ({
      ...d,
      uploadedAt: d.uploadedAt.toISOString(),
      analyzedAt: d.analyzedAt ? d.analyzedAt.toISOString() : null,
      content: d.content ?? null,
    }))
  );
});

router.post("/matters/:matterId/documents", async (req, res): Promise<void> => {
  const params = CreateDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [matter] = await db.select().from(mattersTable).where(eq(mattersTable.id, params.data.matterId));
  if (!matter) {
    res.status(404).json({ error: "Matter not found" });
    return;
  }

  const [doc] = await db
    .insert(documentsTable)
    .values({ ...parsed.data, matterId: params.data.matterId })
    .returning();

  await db.insert(activityLogTable).values({
    type: "document_analyzed",
    description: `Document "${doc.name}" added to matter "${matter.name}"`,
    matterName: matter.name,
    documentName: doc.name,
  });

  res.status(201).json({
    ...doc,
    uploadedAt: doc.uploadedAt.toISOString(),
    analyzedAt: doc.analyzedAt ? doc.analyzedAt.toISOString() : null,
    content: doc.content ?? null,
  });
});

router.get("/documents/:documentId", async (req, res): Promise<void> => {
  const params = GetDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, params.data.documentId));
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  res.json({
    ...doc,
    uploadedAt: doc.uploadedAt.toISOString(),
    analyzedAt: doc.analyzedAt ? doc.analyzedAt.toISOString() : null,
    content: doc.content ?? null,
  });
});

router.delete("/documents/:documentId", async (req, res): Promise<void> => {
  const params = DeleteDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.delete(documentsTable).where(eq(documentsTable.id, params.data.documentId)).returning();
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  res.sendStatus(204);
});

function generateAnalysis(docType: string, docName: string) {
  const riskProfiles: Record<string, { summary: string; risk: string; flags: Array<{ severity: string; type: string; description: string; clauseText: string; recommendation: string }>; recommendations: string[]; playbook: Array<{ category: string; checkName: string; result: string; detail: string }> }> = {
    "NDA": {
      summary: "This Non-Disclosure Agreement has been analyzed. The document contains standard confidentiality provisions but requires attention on the definition of confidential information scope and the exclusions clause, which may be overly broad.",
      risk: "medium",
      flags: [
        { severity: "warning", type: "confidentiality", description: "Definition of 'Confidential Information' may be overly broad, capturing publicly available information", clauseText: '"Confidential Information means any and all information disclosed by either party..."', recommendation: "Narrow the definition to exclude publicly available, independently developed, or third-party received information" },
        { severity: "warning", type: "termination", description: "Survival clause extends confidentiality obligations for 5 years post-termination — potentially burdensome", clauseText: '"Obligations under this Agreement shall survive termination for a period of five (5) years"', recommendation: "Negotiate down to 2-3 years for standard commercial NDAs" },
        { severity: "info", type: "other", description: "No dispute resolution mechanism specified — defaults to litigation", clauseText: "", recommendation: "Add arbitration or mediation clause to reduce litigation exposure" },
      ],
      recommendations: ["Narrow scope of 'Confidential Information' definition", "Reduce survival period to 2-3 years", "Add a mutual confidentiality clause if not already present", "Include an arbitration clause for dispute resolution"],
      playbook: [
        { category: "Confidentiality", checkName: "Mutual Confidentiality", result: "pass", detail: "Both parties are bound by confidentiality obligations" },
        { category: "Confidentiality", checkName: "Definition Scope", result: "flag", detail: "Definition may capture publicly available information" },
        { category: "Term & Termination", checkName: "Termination Notice", result: "pass", detail: "30-day termination notice period specified" },
        { category: "Term & Termination", checkName: "Survival Period", result: "flag", detail: "5-year survival period is above standard" },
        { category: "Liability", checkName: "Liability Cap", result: "missing", detail: "No liability cap specified for breach of confidentiality" },
        { category: "General", checkName: "Governing Law", result: "pass", detail: "Governing law and jurisdiction specified" },
      ],
    },
    "Service Agreement": {
      summary: "This Service Agreement presents several significant risk areas including an uncapped liability provision, one-sided indemnification clause, and IP ownership terms that may not adequately protect your interests.",
      risk: "high",
      flags: [
        { severity: "critical", type: "liability", description: "No limitation of liability clause — unlimited exposure to consequential damages", clauseText: '"Provider shall be liable for all damages arising from breach of this Agreement"', recommendation: "Add mutual limitation of liability capped at 12 months of fees paid, excluding gross negligence and willful misconduct" },
        { severity: "critical", type: "indemnity", description: "One-sided indemnification — customer indemnifies provider but not vice versa", clauseText: '"Customer shall indemnify and hold harmless Provider from any third-party claims..."', recommendation: "Negotiate mutual indemnification covering IP infringement, gross negligence, and willful misconduct" },
        { severity: "warning", type: "ip", description: "Work product ownership ambiguous — may default to contractor retention", clauseText: '"Provider retains all intellectual property created in performance of Services"', recommendation: "Explicitly assign all work-for-hire IP to the customer or negotiate a perpetual license" },
        { severity: "warning", type: "termination", description: "No termination for convenience clause — locked in for full contract term", clauseText: '"This Agreement may only be terminated for material breach with 60 days cure period"', recommendation: "Add termination for convenience with 30-day notice and pro-rata fee refund" },
      ],
      recommendations: ["Add mutual liability cap at 12 months fees paid", "Negotiate mutual indemnification clause", "Clarify IP ownership or obtain broad license", "Add termination for convenience clause", "Review SLA terms and remedy provisions"],
      playbook: [
        { category: "Liability", checkName: "Liability Cap", result: "missing", detail: "No cap on liability — critical risk" },
        { category: "Liability", checkName: "Consequential Damages", result: "missing", detail: "No exclusion of consequential damages" },
        { category: "Indemnity", checkName: "Mutual Indemnity", result: "flag", detail: "One-sided indemnification in favor of provider" },
        { category: "IP", checkName: "Work Product Ownership", result: "flag", detail: "Provider retains IP — customer has no assignment" },
        { category: "Term & Termination", checkName: "Termination for Convenience", result: "missing", detail: "No termination for convenience provision" },
        { category: "Term & Termination", checkName: "Cure Period", result: "pass", detail: "60-day cure period for material breach" },
        { category: "Payment", checkName: "Payment Terms", result: "pass", detail: "Net 30 payment terms specified" },
        { category: "Payment", checkName: "Late Fees", result: "pass", detail: "1.5% monthly late fee specified" },
      ],
    },
    "LOI": {
      summary: "This Letter of Intent for the proposed acquisition contains standard M&A provisions. The exclusivity period and no-shop clause are within market range. Key areas requiring attention: purchase price adjustment mechanism and representations/warranties scope.",
      risk: "low",
      flags: [
        { severity: "info", type: "other", description: "Earnout provisions lack clear measurement criteria", clauseText: '"Subject to Buyer satisfaction with due diligence and business performance"', recommendation: "Define specific EBITDA or revenue targets for earnout calculation with clear measurement periods" },
        { severity: "info", type: "other", description: "MAC definition is narrower than typical — consider expanding exclusions", clauseText: '"Material Adverse Change shall mean any event materially adversely affecting the Business"', recommendation: "Expand MAC exclusions to cover industry-wide conditions, regulatory changes, and pandemic events" },
      ],
      recommendations: ["Define earnout measurement criteria with specificity", "Expand MAC definition exclusions", "Negotiate break-up fee provisions for buyer protection", "Clarify scope of representations and warranties"],
      playbook: [
        { category: "Structure", checkName: "Purchase Price", result: "pass", detail: "Purchase price and structure clearly specified" },
        { category: "Structure", checkName: "Earnout Terms", result: "flag", detail: "Earnout criteria need more specificity" },
        { category: "Due Diligence", checkName: "Due Diligence Period", result: "pass", detail: "45-day due diligence period specified" },
        { category: "Exclusivity", checkName: "No-Shop Clause", result: "pass", detail: "60-day exclusivity period — within market range" },
        { category: "Conditions", checkName: "MAC Definition", result: "flag", detail: "MAC exclusions narrower than typical" },
        { category: "Closing", checkName: "Closing Conditions", result: "pass", detail: "Standard closing conditions specified" },
      ],
    },
  };

  const defaultProfile = {
    summary: `This ${docType} document has been analyzed by the Lex AI engine. The document requires review of standard provisions including liability, indemnity, and termination clauses.`,
    risk: "medium",
    flags: [
      { severity: "warning", type: "liability", description: "Liability provisions require review and potential negotiation", clauseText: "", recommendation: "Review and negotiate liability cap and consequential damages exclusion" },
      { severity: "info", type: "other", description: "Governing law and dispute resolution should be confirmed", clauseText: "", recommendation: "Confirm governing law aligns with your jurisdiction preferences" },
    ],
    recommendations: ["Review all material terms carefully", "Negotiate standard protections where absent", "Confirm governing law and jurisdiction"],
    playbook: [
      { category: "General", checkName: "Governing Law", result: "pass", detail: "Governing law specified" },
      { category: "Liability", checkName: "Liability Cap", result: "flag", detail: "Review required" },
    ],
  };

  return riskProfiles[docType] ?? defaultProfile;
}

router.post("/documents/:documentId/analyze", async (req, res): Promise<void> => {
  const params = AnalyzeDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, params.data.documentId));
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  const profile = generateAnalysis(doc.type, doc.name);

  await db.update(documentsTable).set({ status: "analyzed", riskLevel: profile.risk, analyzedAt: new Date() }).where(eq(documentsTable.id, doc.id));

  const existingAnalysis = await db.select().from(documentAnalysesTable).where(eq(documentAnalysesTable.documentId, doc.id));
  if (existingAnalysis.length > 0) {
    await db.delete(riskFlagsTable).where(eq(riskFlagsTable.documentId, doc.id));
    await db.delete(documentAnalysesTable).where(eq(documentAnalysesTable.documentId, doc.id));
  }

  const [analysis] = await db
    .insert(documentAnalysesTable)
    .values({
      documentId: doc.id,
      summary: profile.summary,
      overallRisk: profile.risk,
      recommendations: profile.recommendations,
    })
    .returning();

  const insertedFlags = await db
    .insert(riskFlagsTable)
    .values(profile.flags.map((f) => ({ documentId: doc.id, ...f })))
    .returning();

  const insertedChecks = await db
    .insert(playbookChecksTable)
    .values(profile.playbook.map((p) => ({ analysisId: analysis.id, ...p })))
    .returning();

  const [matter] = await db.select().from(mattersTable).where(eq(mattersTable.id, doc.matterId));
  const criticalCount = insertedFlags.filter((f) => f.severity === "critical").length;

  await db.insert(activityLogTable).values({
    type: criticalCount > 0 ? "risk_flagged" : "document_analyzed",
    description: criticalCount > 0
      ? `${criticalCount} critical risk flag${criticalCount > 1 ? "s" : ""} found in "${doc.name}"`
      : `AI analysis complete for "${doc.name}" — risk level: ${profile.risk}`,
    matterName: matter?.name ?? null,
    documentName: doc.name,
    severity: profile.risk,
  });

  res.json({
    id: analysis.id,
    documentId: doc.id,
    summary: analysis.summary,
    overallRisk: analysis.overallRisk,
    recommendations: analysis.recommendations as string[],
    riskFlags: insertedFlags.map((f) => ({
      id: f.id,
      documentId: f.documentId,
      documentName: doc.name,
      matterName: matter?.name ?? null,
      severity: f.severity,
      type: f.type,
      description: f.description,
      clauseText: f.clauseText ?? null,
      recommendation: f.recommendation ?? null,
    })),
    playbookResults: insertedChecks.map((c) => ({
      id: c.id,
      category: c.category,
      checkName: c.checkName,
      result: c.result,
      detail: c.detail ?? null,
    })),
    analyzedAt: analysis.analyzedAt.toISOString(),
  });
});

router.get("/documents/:documentId/analysis", async (req, res): Promise<void> => {
  const params = GetDocumentAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, params.data.documentId));
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  const [analysis] = await db.select().from(documentAnalysesTable).where(eq(documentAnalysesTable.documentId, params.data.documentId));
  if (!analysis) {
    res.status(404).json({ error: "No analysis found for this document" });
    return;
  }

  const flags = await db.select().from(riskFlagsTable).where(eq(riskFlagsTable.documentId, params.data.documentId));
  const checks = await db.select().from(playbookChecksTable).where(eq(playbookChecksTable.analysisId, analysis.id));
  const [matter] = await db.select().from(mattersTable).where(eq(mattersTable.id, doc.matterId));

  res.json({
    id: analysis.id,
    documentId: doc.id,
    summary: analysis.summary,
    overallRisk: analysis.overallRisk,
    recommendations: analysis.recommendations as string[],
    riskFlags: flags.map((f) => ({
      id: f.id,
      documentId: f.documentId,
      documentName: doc.name,
      matterName: matter?.name ?? null,
      severity: f.severity,
      type: f.type,
      description: f.description,
      clauseText: f.clauseText ?? null,
      recommendation: f.recommendation ?? null,
    })),
    playbookResults: checks.map((c) => ({
      id: c.id,
      category: c.category,
      checkName: c.checkName,
      result: c.result,
      detail: c.detail ?? null,
    })),
    analyzedAt: analysis.analyzedAt.toISOString(),
  });
});

export default router;
