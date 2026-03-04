import { z } from 'zod';
import { insertGroupSchema, joinGroupSchema } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  forbidden: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const GroupMemberInfoSchema = z.object({
  userId: z.string(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  weeklyCount: z.number(),
});

export const CurrentGroupResponseSchema = z.object({
  group: z.object({
    id: z.number(),
    name: z.string(),
    joinCode: z.string(),
  }),
  members: z.array(GroupMemberInfoSchema),
  currentUserWeeklyCount: z.number(),
});

export const WeeklyHistorySchema = z.object({
  weekId: z.string(),
  count: z.number()
});

export const api = {
  groups: {
    create: {
      method: 'POST' as const,
      path: '/api/groups' as const,
      input: insertGroupSchema,
      responses: {
        201: CurrentGroupResponseSchema,
        400: errorSchemas.validation,
      }
    },
    join: {
      method: 'POST' as const,
      path: '/api/groups/join' as const,
      input: joinGroupSchema,
      responses: {
        200: CurrentGroupResponseSchema,
        400: errorSchemas.validation,
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      }
    },
    leave: {
      method: 'POST' as const,
      path: '/api/groups/leave' as const,
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      }
    },
    current: {
      method: 'GET' as const,
      path: '/api/groups/current' as const,
      responses: {
        200: CurrentGroupResponseSchema.nullable(),
      }
    }
  },
  events: {
    create: {
      method: 'POST' as const,
      path: '/api/events' as const,
      responses: {
        201: z.object({ message: z.string() }),
        400: errorSchemas.validation,
        403: errorSchemas.forbidden,
      }
    },
    history: {
      method: 'GET' as const,
      path: '/api/events/history' as const,
      responses: {
        200: z.array(WeeklyHistorySchema)
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}

export type CurrentGroupResponse = z.infer<typeof CurrentGroupResponseSchema>;
export type GroupMemberInfo = z.infer<typeof GroupMemberInfoSchema>;
export type WeeklyHistory = z.infer<typeof WeeklyHistorySchema>;
