import type { Quarter, Objective, KeyResult, Milestone, ActionItem } from '../types';

type DbRow = Record<string, unknown>;

function toDate(val: unknown): Date {
  if (val instanceof Date) return val;
  if (typeof val === 'string' || typeof val === 'number') return new Date(val);
  return new Date();
}

function toISOOrNull(val: Date | undefined | null): string | null {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  return null;
}

// --- From DB rows to app types ---

export function rowToQuarter(row: DbRow): Quarter {
  return {
    id: row.id as string,
    year: row.year as number,
    quarter: row.quarter as (1 | 2 | 3 | 4),
    startDate: toDate(row.start_date),
    endDate: toDate(row.end_date),
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function rowToObjective(row: DbRow): Objective {
  return {
    id: row.id as string,
    quarterId: row.quarter_id as string,
    title: row.title as string,
    description: (row.description as string) || undefined,
    status: row.status as Objective['status'],
    sortOrder: row.sort_order as number,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function rowToKeyResult(row: DbRow): KeyResult {
  return {
    id: row.id as string,
    objectiveId: row.objective_id as string,
    title: row.title as string,
    targetValue: Number(row.target_value),
    currentValue: Number(row.current_value),
    unit: row.unit as string,
    status: row.status as KeyResult['status'],
    sortOrder: row.sort_order as number,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function rowToMilestone(row: DbRow): Milestone {
  return {
    id: row.id as string,
    keyResultId: (row.key_result_id as string) || undefined,
    objectiveId: (row.objective_id as string) || undefined,
    title: row.title as string,
    dueDate: row.due_date ? toDate(row.due_date) : undefined,
    completedAt: row.completed_at ? toDate(row.completed_at) : undefined,
    sortOrder: row.sort_order as number,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

export function rowToActionItem(row: DbRow): ActionItem {
  return {
    id: row.id as string,
    keyResultId: row.key_result_id as string,
    title: row.title as string,
    completed: row.completed as boolean,
    dueDate: row.due_date ? toDate(row.due_date) : undefined,
    completedAt: row.completed_at ? toDate(row.completed_at) : undefined,
    sortOrder: row.sort_order as number,
    createdAt: toDate(row.created_at),
    updatedAt: toDate(row.updated_at),
  };
}

// --- From app types to DB insert/update payloads ---

export function quarterToRow(q: Partial<Quarter> & { userId?: string }) {
  const row: DbRow = {};
  if (q.userId) row.user_id = q.userId;
  if (q.year !== undefined) row.year = q.year;
  if (q.quarter !== undefined) row.quarter = q.quarter;
  if (q.startDate !== undefined) row.start_date = q.startDate.toISOString();
  if (q.endDate !== undefined) row.end_date = q.endDate.toISOString();
  return row;
}

export function objectiveToRow(o: Partial<Objective> & { userId?: string }) {
  const row: DbRow = {};
  if (o.userId) row.user_id = o.userId;
  if (o.quarterId !== undefined) row.quarter_id = o.quarterId;
  if (o.title !== undefined) row.title = o.title;
  if (o.description !== undefined) row.description = o.description || null;
  if (o.status !== undefined) row.status = o.status;
  if (o.sortOrder !== undefined) row.sort_order = o.sortOrder;
  return row;
}

export function keyResultToRow(kr: Partial<KeyResult> & { userId?: string }) {
  const row: DbRow = {};
  if (kr.userId) row.user_id = kr.userId;
  if (kr.objectiveId !== undefined) row.objective_id = kr.objectiveId;
  if (kr.title !== undefined) row.title = kr.title;
  if (kr.targetValue !== undefined) row.target_value = kr.targetValue;
  if (kr.currentValue !== undefined) row.current_value = kr.currentValue;
  if (kr.unit !== undefined) row.unit = kr.unit;
  if (kr.status !== undefined) row.status = kr.status;
  if (kr.sortOrder !== undefined) row.sort_order = kr.sortOrder;
  return row;
}

export function milestoneToRow(m: Partial<Milestone> & { userId?: string }) {
  const row: DbRow = {};
  if (m.userId) row.user_id = m.userId;
  if (m.keyResultId !== undefined) row.key_result_id = m.keyResultId || null;
  if (m.objectiveId !== undefined) row.objective_id = m.objectiveId || null;
  if (m.title !== undefined) row.title = m.title;
  if (m.dueDate !== undefined) row.due_date = toISOOrNull(m.dueDate);
  if (m.completedAt !== undefined) row.completed_at = toISOOrNull(m.completedAt);
  if (m.sortOrder !== undefined) row.sort_order = m.sortOrder;
  return row;
}

export function actionItemToRow(ai: Partial<ActionItem> & { userId?: string }) {
  const row: DbRow = {};
  if (ai.userId) row.user_id = ai.userId;
  if (ai.keyResultId !== undefined) row.key_result_id = ai.keyResultId;
  if (ai.title !== undefined) row.title = ai.title;
  if (ai.completed !== undefined) row.completed = ai.completed;
  if (ai.dueDate !== undefined) row.due_date = toISOOrNull(ai.dueDate);
  if (ai.completedAt !== undefined) row.completed_at = toISOOrNull(ai.completedAt);
  if (ai.sortOrder !== undefined) row.sort_order = ai.sortOrder;
  return row;
}
