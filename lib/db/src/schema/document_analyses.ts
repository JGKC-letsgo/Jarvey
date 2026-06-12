import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { documentsTable } from "./documents";

export const documentAnalysesTable = pgTable("document_analyses", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documentsTable.id, { onDelete: "cascade" }),
  summary: text("summary").notNull(),
  overallRisk: text("overall_risk").notNull().default("none"),
  recommendations: jsonb("recommendations").notNull().default([]),
  analyzedAt: timestamp("analyzed_at").notNull().defaultNow(),
});

export const insertDocumentAnalysisSchema = createInsertSchema(documentAnalysesTable).omit({ id: true, analyzedAt: true });
export type InsertDocumentAnalysis = z.infer<typeof insertDocumentAnalysisSchema>;
export type DocumentAnalysis = typeof documentAnalysesTable.$inferSelect;
