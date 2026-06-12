import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { documentAnalysesTable } from "./document_analyses";

export const playbookChecksTable = pgTable("playbook_checks", {
  id: serial("id").primaryKey(),
  analysisId: integer("analysis_id").notNull().references(() => documentAnalysesTable.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  checkName: text("check_name").notNull(),
  result: text("result").notNull().default("missing"),
  detail: text("detail"),
});

export const insertPlaybookCheckSchema = createInsertSchema(playbookChecksTable).omit({ id: true });
export type InsertPlaybookCheck = z.infer<typeof insertPlaybookCheckSchema>;
export type PlaybookCheck = typeof playbookChecksTable.$inferSelect;
