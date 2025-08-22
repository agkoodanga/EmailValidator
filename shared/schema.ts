import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'email_validation' | 'web_search'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  results: json("results").notNull(),
  totalEmails: integer("total_emails").default(0),
  validEmails: integer("valid_emails").default(0),
  successRate: text("success_rate").default("0%"),
});

export const validationResults = pgTable("validation_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id),
  email: text("email").notNull(),
  isValid: boolean("is_valid").notNull(),
  details: json("details"),
  companyInfo: json("company_info"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rapidApiKey: text("rapid_api_key").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertValidationResultSchema = createInsertSchema(validationResults).omit({
  id: true,
  createdAt: true,
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertValidationResult = z.infer<typeof insertValidationResultSchema>;
export type ValidationResult = typeof validationResults.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = typeof apiKeys.$inferSelect;

// Additional types for API responses
export interface EmailValidationResponse {
  email: string;
  isValid: boolean;
  details: any;
  companyInfo: any;
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  emails: string[];
}

export interface ProcessingProgress {
  processed: number;
  total: number;
  percentage: number;
  validCount: number;
  invalidCount: number;
}
