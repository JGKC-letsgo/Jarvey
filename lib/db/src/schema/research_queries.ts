import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { mattersTable } from "./matters";

export const researchQueriesTable = pgTable("research_queries", {
  id: serial("id").primaryKey(),
  matterId: integer("matter_id").notNull().references(() => mattersTable.id, { onDelete: "cascade" }),
  query: text("query").notNull(),
  answer: text("answer").notNull(),
  citations: jsonb("citations").notNull().default([]),
  jurisdiction: text("jurisdiction"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertResearchQuerySchema = createInsertSchema(researchQueriesTable).omit({ id: true, createdAt: true });
export type InsertResearchQuery = z.infer<typeof insertResearchQuerySchema>;
export type ResearchQuery = typeof researchQueriesTable.$inferSelect;
