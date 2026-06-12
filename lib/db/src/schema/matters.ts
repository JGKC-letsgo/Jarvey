import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mattersTable = pgTable("matters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull().default("active"),
  clientName: text("client_name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMatterSchema = createInsertSchema(mattersTable).omit({ id: true, createdAt: true });
export type InsertMatter = z.infer<typeof insertMatterSchema>;
export type Matter = typeof mattersTable.$inferSelect;
