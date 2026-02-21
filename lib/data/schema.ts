import { z } from 'zod';

export const statusSchema = z.enum(['on_track', 'at_risk', 'off_track']);

export const quarterSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  quarter: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  startDate: z.date(),
  endDate: z.date(),
});

export const objectiveSchema = z.object({
  quarterId: z.string().uuid(),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  status: statusSchema,
  sortOrder: z.number(),
});

export const keyResultSchema = z.object({
  objectiveId: z.string().uuid(),
  title: z.string().min(1, 'Title is required').max(200),
  targetValue: z.number(),
  currentValue: z.number(),
  unit: z.string().min(1, 'Unit is required'),
  status: statusSchema,
  sortOrder: z.number(),
});

export const milestoneSchema = z.object({
  keyResultId: z.string().uuid().optional(),
  objectiveId: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  dueDate: z.date().optional(),
  completedAt: z.date().optional(),
  sortOrder: z.number(),
}).refine(data => data.keyResultId || data.objectiveId, {
  message: "Either keyResultId or objectiveId must be provided",
  path: ["keyResultId"]
});

export const actionItemSchema = z.object({
  keyResultId: z.string().uuid(),
  title: z.string().min(1, 'Title is required').max(200),
  completed: z.boolean(),
  dueDate: z.date().optional(),
  completedAt: z.date().optional(),
  sortOrder: z.number(),
});
