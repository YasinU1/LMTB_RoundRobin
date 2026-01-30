
import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"), // Optional
  interests: text("interests").array().default([]), // Generic interests
  skills: text("skills").array().default([]), // Generic skills
  founderStage: text("founder_stage"), // Ideation, MVP, etc.
  occupation: text("occupation"), // Student, Job title, etc.
  isAvailable: boolean("is_available").default(true), // For round robin participation
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rounds = pgTable("rounds", {
  id: serial("id").primaryKey(),
  date: timestamp("date").defaultNow(),
  status: text("status").default("active"), // active, completed
});

export const pairings = pgTable("pairings", {
  id: serial("id").primaryKey(),
  roundId: integer("round_id").notNull(),
  user1Id: integer("user1_id").notNull(),
  user2Id: integer("user2_id").notNull(),
  matchedOn: text("matched_on").array().default([]), // What interests they matched on
});

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertRoundSchema = createInsertSchema(rounds).omit({ id: true, date: true });
export const insertPairingSchema = createInsertSchema(pairings).omit({ id: true });

// === TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Round = typeof rounds.$inferSelect;
export type Pairing = typeof pairings.$inferSelect;

// Request Types
export type CreateUserRequest = InsertUser;
export type UpdateUserRequest = Partial<InsertUser>;
export type BulkImportRequest = { names: string[] };
export type GeneratePairsRequest = { roundName?: string }; // Optional metadata

// Response Types
export type UserResponse = User;
export type PairingResponse = Pairing & { user1: User; user2: User };
