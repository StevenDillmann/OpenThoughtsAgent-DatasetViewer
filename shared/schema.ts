import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const datasetSchema = z.object({
  id: z.string(),
  name: z.string(),
  lastModified: z.string().optional(),
  downloads: z.number().optional(),
  tags: z.array(z.string()).optional(),
});

export const parquetFileSchema = z.object({
  config: z.string(),
  split: z.string(),
  url: z.string(),
  filename: z.string().optional(),
  size: z.number().optional(),
});

export const taskFileSchema = z.object({
  filename: z.string(),
  content: z.string(),
  language: z.string(),
});

export const parquetRowSchema = z.record(z.any());

export const fetchRowsRequestSchema = z.object({
  url: z.string(),
  rowCount: z.number().min(1).max(100).default(5),
});

export type Dataset = z.infer<typeof datasetSchema>;
export type ParquetFile = z.infer<typeof parquetFileSchema>;
export type TaskFile = z.infer<typeof taskFileSchema>;
export type ParquetRow = z.infer<typeof parquetRowSchema>;
export type FetchRowsRequest = z.infer<typeof fetchRowsRequestSchema>;
