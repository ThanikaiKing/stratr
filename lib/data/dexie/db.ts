import Dexie, { type Table } from 'dexie';
import { Quarter, Objective, KeyResult, Milestone, ActionItem } from '../types';

export class LifePlannerDB extends Dexie {
  quarters!: Table<Quarter, string>;
  objectives!: Table<Objective, string>;
  keyResults!: Table<KeyResult, string>;
  milestones!: Table<Milestone, string>;
  actionItems!: Table<ActionItem, string>;

  constructor() {
    super('LifePlannerDB');
    this.version(1).stores({
      quarters: 'id, year, quarter',
      objectives: 'id, quarterId, sortOrder',
      keyResults: 'id, objectiveId, sortOrder',
      milestones: 'id, keyResultId, objectiveId, sortOrder',
      actionItems: 'id, keyResultId, sortOrder'
    });
  }
}

export const db = new LifePlannerDB();
