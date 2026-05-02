import { pgTable, text, jsonb, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const nicheEnum = pgEnum("niche", ["design", "dev", "writing", "video", "marketing"]);
export const experienceEnum = pgEnum("experience_range", ["0-2", "3-5", "6-10", "10+"]);
export const marketEnum = pgEnum("market", ["US", "UK", "EU", "Asia", "Other"]);
export const projectTypeEnum = pgEnum("project_type", ["hourly", "fixed", "retainer"]);
export const proposalStatusEnum = pgEnum("proposal_status", ["draft", "sent", "accepted"]);

export const proposalsTable = pgTable("proposals", {
  id: text("id").primaryKey(),
  shareToken: text("share_token").notNull().unique(),
  clientName: text("client_name").notNull(),
  projectTitle: text("project_title").notNull(),
  niche: text("niche").notNull(),
  experienceRange: text("experience_range").notNull(),
  market: text("market").notNull(),
  projectType: text("project_type").notNull(),
  deliverables: jsonb("deliverables").notNull().default([]),
  rates: jsonb("rates").notNull(),
  introParagraph: text("intro_paragraph"),
  termsSection: text("terms_section"),
  status: text("status").notNull().default("draft"),
  paymentAmount: text("payment_amount"),
  paymentStatus: text("payment_status").notNull().default("none"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertProposalSchema = createInsertSchema(proposalsTable).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposalsTable.$inferSelect;
