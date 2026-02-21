export type Status = 'on_track' | 'at_risk' | 'off_track';

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Quarter extends BaseEntity {
  year: number;
  quarter: 1 | 2 | 3 | 4;
  startDate: Date;
  endDate: Date;
}

export interface Objective extends BaseEntity {
  quarterId: string;
  title: string;
  description?: string;
  status: Status;
  sortOrder: number;
}

export interface KeyResult extends BaseEntity {
  objectiveId: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  status: Status;
  sortOrder: number;
}

export interface Milestone extends BaseEntity {
  keyResultId?: string;
  objectiveId?: string;
  title: string;
  dueDate?: Date;
  completedAt?: Date;
  sortOrder: number;
}

export interface ActionItem extends BaseEntity {
  keyResultId: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
  completedAt?: Date;
  sortOrder: number;
}
