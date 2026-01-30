
import { z } from 'zod';
import { insertUserSchema, users, rounds, pairings } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users',
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/users/:id',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/users',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    bulkImport: {
      method: 'POST' as const,
      path: '/api/users/bulk',
      input: z.object({ names: z.array(z.string()) }),
      responses: {
        201: z.object({ count: z.number(), message: z.string() }),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/users/:id',
      input: insertUserSchema.partial(),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/users/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  rounds: {
    list: {
      method: 'GET' as const,
      path: '/api/rounds',
      responses: {
        200: z.array(z.custom<typeof rounds.$inferSelect>()),
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/rounds/generate',
      input: z.object({}).optional(), // No input needed for simple round robin for now
      responses: {
        201: z.object({
          roundId: z.number(),
          pairingsCount: z.number(),
          pairings: z.array(z.custom<typeof pairings.$inferSelect>()),
        }),
      },
    },
    getPairings: {
      method: 'GET' as const,
      path: '/api/rounds/:id/pairings',
      responses: {
        200: z.array(z.object({
          id: z.number(),
          roundId: z.number(),
          user1Id: z.number(),
          user2Id: z.number(),
          matchedOn: z.array(z.string()).nullable(),
          user1: z.custom<typeof users.$inferSelect>(),
          user2: z.custom<typeof users.$inferSelect>(),
        })),
        404: errorSchemas.notFound,
      },
    }
  }
};

// ============================================
// HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
