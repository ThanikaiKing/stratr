import { Quarter, Objective, KeyResult, Milestone, ActionItem } from './types';

export interface DataService {
  // Quarters
  getQuarters(): Promise<Quarter[]>;
  getQuarter(id: string): Promise<Quarter | undefined>;
  createQuarter(quarter: Omit<Quarter, 'id' | 'createdAt' | 'updatedAt'>): Promise<Quarter>;
  updateQuarter(id: string, updates: Partial<Quarter>): Promise<Quarter>;
  deleteQuarter(id: string): Promise<void>;

  // Objectives
  getObjectives(quarterId: string): Promise<Objective[]>;
  getObjective(id: string): Promise<Objective | undefined>;
  createObjective(objective: Omit<Objective, 'id' | 'createdAt' | 'updatedAt'>): Promise<Objective>;
  updateObjective(id: string, updates: Partial<Objective>): Promise<Objective>;
  deleteObjective(id: string): Promise<void>;

  // Key Results
  getKeyResults(objectiveId: string): Promise<KeyResult[]>;
  getKeyResult(id: string): Promise<KeyResult | undefined>;
  createKeyResult(keyResult: Omit<KeyResult, 'id' | 'createdAt' | 'updatedAt'>): Promise<KeyResult>;
  updateKeyResult(id: string, updates: Partial<KeyResult>): Promise<KeyResult>;
  deleteKeyResult(id: string): Promise<void>;

  // Milestones
  getMilestonesByKeyResult(keyResultId: string): Promise<Milestone[]>;
  getMilestonesByObjective(objectiveId: string): Promise<Milestone[]>;
  getMilestone(id: string): Promise<Milestone | undefined>;
  createMilestone(milestone: Omit<Milestone, 'id' | 'createdAt' | 'updatedAt'>): Promise<Milestone>;
  updateMilestone(id: string, updates: Partial<Milestone>): Promise<Milestone>;
  deleteMilestone(id: string): Promise<void>;

  // Action Items
  getActionItems(keyResultId: string): Promise<ActionItem[]>;
  getActionItem(id: string): Promise<ActionItem | undefined>;
  createActionItem(actionItem: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<ActionItem>;
  updateActionItem(id: string, updates: Partial<ActionItem>): Promise<ActionItem>;
  deleteActionItem(id: string): Promise<void>;

  // Reordering
  updateObjectiveOrders(updates: { id: string; sortOrder: number }[]): Promise<void>;
  updateKeyResultOrders(updates: { id: string; sortOrder: number }[]): Promise<void>;
  updateActionItemOrders(updates: { id: string; sortOrder: number }[]): Promise<void>;

  // Import/Export
  exportData(): Promise<string>;
  importData(jsonData: string): Promise<void>;
}
