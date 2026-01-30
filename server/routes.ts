
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === Users ===

  app.get(api.users.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    if (search) {
      const users = await storage.searchUsers(search);
      res.json(users);
    } else {
      const users = await storage.getUsers();
      res.json(users);
    }
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  });

  app.post(api.users.create.path, async (req, res) => {
    try {
      const input = api.users.create.input.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.users.bulkImport.path, async (req, res) => {
    try {
      const input = api.users.bulkImport.input.parse(req.body);
      const users = await storage.bulkCreateUsers(input.names);
      res.status(201).json({ count: users.length, message: `Successfully imported ${users.length} users` });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.users.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.users.update.input.parse(req.body);
      const updated = await storage.updateUser(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: 'User not found' });
    }
  });

  app.delete(api.users.delete.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      await storage.deleteUser(id);
      res.status(204).end();
    } catch (err) {
      res.status(404).json({ message: 'User not found' });
    }
  });

  // === Rounds & Pairing Logic ===

  app.get(api.rounds.list.path, async (req, res) => {
    const rounds = await storage.getRounds();
    res.json(rounds);
  });

  app.post(api.rounds.generate.path, async (req, res) => {
    // 1. Get all available users
    const allUsers = await storage.getUsers();
    const availableUsers = allUsers.filter(u => u.isAvailable);

    if (availableUsers.length < 2) {
      return res.status(400).json({ message: "Not enough available users to generate a round" });
    }

    // 2. Create a new round
    const round = await storage.createRound();

    // 3. Simple Pairing Logic (Generic Interest Matching)
    // We shuffle users first to ensure randomness in round robin
    const shuffled = [...availableUsers].sort(() => Math.random() - 0.5);
    const pairs: { roundId: number; user1Id: number; user2Id: number; matchedOn: string[] }[] = [];
    const usedIndices = new Set<number>();

    for (let i = 0; i < shuffled.length; i++) {
      if (usedIndices.has(i)) continue;

      let bestMatchIndex = -1;
      let maxSharedInterests = -1;
      let sharedTags: string[] = [];

      // Try to find a partner
      for (let j = i + 1; j < shuffled.length; j++) {
        if (usedIndices.has(j)) continue;

        const u1 = shuffled[i];
        const u2 = shuffled[j];

        // Calculate intersection of interests
        const intersection = (u1.interests || []).filter(x => (u2.interests || []).includes(x));
        
        if (intersection.length > maxSharedInterests) {
          maxSharedInterests = intersection.length;
          bestMatchIndex = j;
          sharedTags = intersection;
        }
      }

      // If no match found (or last person), pick the first available or skip if odd
      if (bestMatchIndex === -1) {
        // Try to pick *any* available person if we didn't find one by interest
        for (let j = i + 1; j < shuffled.length; j++) {
            if (!usedIndices.has(j)) {
                bestMatchIndex = j;
                break;
            }
        }
      }

      if (bestMatchIndex !== -1) {
        usedIndices.add(i);
        usedIndices.add(bestMatchIndex);
        pairs.push({
          roundId: round.id,
          user1Id: shuffled[i].id,
          user2Id: shuffled[bestMatchIndex].id,
          matchedOn: sharedTags
        });
      }
    }

    // 4. Save pairings
    const savedPairings = await storage.createPairings(pairs);

    res.status(201).json({
      roundId: round.id,
      pairingsCount: savedPairings.length,
      pairings: savedPairings
    });
  });

  app.get(api.rounds.getPairings.path, async (req, res) => {
    const pairings = await storage.getPairingsForRound(Number(req.params.id));
    res.json(pairings);
  });

  return httpServer;
}

// Seed function to be called from index.ts if needed, 
// but for this app we'll likely rely on the Admin Import.
export async function seed() {
    const users = await storage.getUsers();
    if (users.length === 0) {
        await storage.bulkCreateUsers([
            "Alice", "Bob", "Charlie", "David", "Eve"
        ]);
        // Add some interests
        const all = await storage.getUsers();
        await storage.updateUser(all[0].id, { interests: ["coding", "hiking"] });
        await storage.updateUser(all[1].id, { interests: ["hiking", "travel"] });
        await storage.updateUser(all[2].id, { interests: ["coding", "gaming"] });
    }
}
