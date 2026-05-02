import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const calculationsTable = pgTable("calculations", {
  id: text("id").primaryKey(),
  niche: text("niche").notNull(),
  experienceRange: text("experience_range").notNull(),
  market: text("market").notNull(),
  projectType: text("project_type").notNull(),
  rates: jsonb("rates").notNull(),
  label: text("label"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCalculationSchema = createInsertSchema(calculationsTable).omit({
  createdAt: true,
});

export type InsertCalculation = z.infer<typeof insertCalculationSchema>;
export type Calculation = typeof calculationsTable.$inferSelect;
