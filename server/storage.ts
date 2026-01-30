
import { db } from "./db";
import {
  users, rounds, pairings,
  type User, type InsertUser, type UpdateUserRequest,
  type Round, type Pairing
} from "@shared/schema";
import { eq, desc, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: UpdateUserRequest): Promise<User>;
  bulkCreateUsers(names: string[]): Promise<User[]>;
  searchUsers(query: string): Promise<User[]>;
  deleteUser(id: number): Promise<void>;

  // Round operations
  createRound(status?: string): Promise<Round>;
  getRounds(): Promise<Round[]>;
  getRound(id: number): Promise<Round | undefined>;

  // Pairing operations
  createPairings(pairingsData: { roundId: number; user1Id: number; user2Id: number; matchedOn: string[] }[]): Promise<Pairing[]>;
  getPairingsForRound(roundId: number): Promise<(Pairing & { user1: User; user2: User })[]>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: UpdateUserRequest): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  async bulkCreateUsers(names: string[]): Promise<User[]> {
    if (names.length === 0) return [];
    
    const values = names.map(name => ({
      name,
      interests: [],
      skills: [],
      isAvailable: true,
      isAdmin: false
    }));

    return await db.insert(users).values(values).returning();
  }

  async searchUsers(query: string): Promise<User[]> {
    // Basic search - could use ilike in real SQL if needed, but for now filtering in memory or exact match if preferred. 
    // Actually, let's use a simple fetch all and filter for MVP or better, simple contains.
    // Drizzle requires specific operators for ilike. Let's just return all for now and filter in route or basic select.
    // Re-implementing with basic select for now.
    const allUsers = await this.getUsers();
    return allUsers.filter(u => u.name.toLowerCase().includes(query.toLowerCase()));
  }

  async deleteUser(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async createRound(status: string = "active"): Promise<Round> {
    const [round] = await db.insert(rounds).values({ status }).returning();
    return round;
  }

  async getRounds(): Promise<Round[]> {
    return await db.select().from(rounds).orderBy(desc(rounds.date));
  }

  async getRound(id: number): Promise<Round | undefined> {
    const [round] = await db.select().from(rounds).where(eq(rounds.id, id));
    return round;
  }

  async createPairings(pairingsData: { roundId: number; user1Id: number; user2Id: number; matchedOn: string[] }[]): Promise<Pairing[]> {
    if (pairingsData.length === 0) return [];
    return await db.insert(pairings).values(pairingsData).returning();
  }

  async getPairingsForRound(roundId: number): Promise<(Pairing & { user1: User; user2: User })[]> {
    // This requires a join or manual fetch. Let's do manual fetch for simplicity and type safety in MVP
    // Or better, use Drizzle's query builder if relations were defined, but I'll stick to manual join logic for clarity.
    
    // Actually, let's try a raw query or multiple selects. 
    // Safest for MVP: Get pairings, then get users.
    const roundPairings = await db.select().from(pairings).where(eq(pairings.roundId, roundId));
    
    if (roundPairings.length === 0) return [];

    const userIds = new Set<number>();
    roundPairings.forEach(p => {
      userIds.add(p.user1Id);
      userIds.add(p.user2Id);
    });

    const usersList = await db.select().from(users).where(inArray(users.id, Array.from(userIds)));
    const userMap = new Map(usersList.map(u => [u.id, u]));

    return roundPairings.map(p => ({
      ...p,
      user1: userMap.get(p.user1Id)!,
      user2: userMap.get(p.user2Id)!
    })).filter(p => p.user1 && p.user2);
  }
}

export const storage = new DatabaseStorage();
