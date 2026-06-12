import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { documentsTable } from "./documents";

export const riskFlagsTable = pgTable("risk_flags", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => documentsTable.id, { onDelete: "cascade" }),
  severity: text("severity").notNull().default("info"),
  type: text("type").notNull(),
  description: text("description").notNull(),
  clauseText: text("clause_text"),
  recommendation: text("recommendation"),
});

export const insertRiskFlagSchema = createInsertSchema(riskFlagsTable).omit({ id: true });
export type InsertRiskFlag = z.infer<typeof insertRiskFlagSchema>;
export type RiskFlag = typeof riskFlagsTable.$inferSelect;
