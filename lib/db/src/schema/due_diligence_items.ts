import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { dueDiligenceRoomsTable } from "./due_diligence_rooms";
import { documentsTable } from "./documents";

export const dueDiligenceItemsTable = pgTable("due_diligence_items", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull().references(() => dueDiligenceRoomsTable.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"),
  priority: text("priority").notNull().default("medium"),
  documentId: integer("document_id").references(() => documentsTable.id, { onDelete: "set null" }),
  notes: text("notes"),
});

export const insertDueDiligenceItemSchema = createInsertSchema(dueDiligenceItemsTable).omit({ id: true });
export type InsertDueDiligenceItem = z.infer<typeof insertDueDiligenceItemSchema>;
export type DueDiligenceItem = typeof dueDiligenceItemsTable.$inferSelect;
