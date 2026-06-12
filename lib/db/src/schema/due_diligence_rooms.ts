import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dueDiligenceRoomsTable = pgTable("due_diligence_rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  dealName: text("deal_name").notNull(),
  description: text("description"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDueDiligenceRoomSchema = createInsertSchema(dueDiligenceRoomsTable).omit({ id: true, createdAt: true });
export type InsertDueDiligenceRoom = z.infer<typeof insertDueDiligenceRoomSchema>;
export type DueDiligenceRoom = typeof dueDiligenceRoomsTable.$inferSelect;
