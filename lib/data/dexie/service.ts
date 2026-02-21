import { DataService } from '../service';
import { Quarter, Objective, KeyResult, Milestone, ActionItem } from '../types';
import { db } from './db';

// Simple UUID generator since crypto.randomUUID isn't always available in all browsers
function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export class DexieDataService implements DataService {
  // Quarters
  async getQuarters(): Promise<Quarter[]> {
    return await db.quarters.orderBy('year').reverse().sortBy('quarter');
  }

  async getQuarter(id: string): Promise<Quarter | undefined> {
    return await db.quarters.get(id);
  }

  async createQuarter(quarter: Omit<Quarter, 'id' | 'createdAt' | 'updatedAt'>): Promise<Quarter> {
    const newQuarter: Quarter = {
      ...quarter,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.quarters.add(newQuarter);
    return newQuarter;
  }

  async updateQuarter(id: string, updates: Partial<Quarter>): Promise<Quarter> {
    await db.quarters.update(id, { ...updates, updatedAt: new Date() });
    const updated = await db.quarters.get(id);
    if (!updated) throw new Error('Quarter not found after update');
    return updated;
  }

  async deleteQuarter(id: string): Promise<void> {
    await db.transaction('rw', [db.quarters, db.objectives, db.keyResults, db.milestones, db.actionItems], async () => {
      const objectives = await db.objectives.where('quarterId').equals(id).toArray();
      const objIds = objectives.map(o => o.id);
      
      const keyResults = await db.keyResults.where('objectiveId').anyOf(objIds).toArray();
      const krIds = keyResults.map(kr => kr.id);
      
      await db.actionItems.where('keyResultId').anyOf(krIds).delete();
      await db.milestones.where('keyResultId').anyOf(krIds).delete();
      await db.milestones.where('objectiveId').anyOf(objIds).delete();
      await db.keyResults.where('objectiveId').anyOf(objIds).delete();
      await db.objectives.where('quarterId').equals(id).delete();
      await db.quarters.delete(id);
    });
  }

  // Objectives
  async getObjectives(quarterId: string): Promise<Objective[]> {
    return await db.objectives.where('quarterId').equals(quarterId).sortBy('sortOrder');
  }

  async getObjective(id: string): Promise<Objective | undefined> {
    return await db.objectives.get(id);
  }

  async createObjective(objective: Omit<Objective, 'id' | 'createdAt' | 'updatedAt'>): Promise<Objective> {
    const newObjective: Objective = {
      ...objective,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.objectives.add(newObjective);
    return newObjective;
  }

  async updateObjective(id: string, updates: Partial<Objective>): Promise<Objective> {
    await db.objectives.update(id, { ...updates, updatedAt: new Date() });
    const updated = await db.objectives.get(id);
    if (!updated) throw new Error('Objective not found after update');
    return updated;
  }

  async deleteObjective(id: string): Promise<void> {
    await db.transaction('rw', [db.objectives, db.keyResults, db.milestones, db.actionItems], async () => {
      const keyResults = await db.keyResults.where('objectiveId').equals(id).toArray();
      const krIds = keyResults.map(kr => kr.id);
      
      await db.actionItems.where('keyResultId').anyOf(krIds).delete();
      await db.milestones.where('keyResultId').anyOf(krIds).delete();
      await db.milestones.where('objectiveId').equals(id).delete();
      await db.keyResults.where('objectiveId').equals(id).delete();
      await db.objectives.delete(id);
    });
  }

  // Key Results
  async getKeyResults(objectiveId: string): Promise<KeyResult[]> {
    return await db.keyResults.where('objectiveId').equals(objectiveId).sortBy('sortOrder');
  }

  async getKeyResult(id: string): Promise<KeyResult | undefined> {
    return await db.keyResults.get(id);
  }

  async createKeyResult(keyResult: Omit<KeyResult, 'id' | 'createdAt' | 'updatedAt'>): Promise<KeyResult> {
    const newKeyResult: KeyResult = {
      ...keyResult,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.keyResults.add(newKeyResult);
    return newKeyResult;
  }

  async updateKeyResult(id: string, updates: Partial<KeyResult>): Promise<KeyResult> {
    await db.keyResults.update(id, { ...updates, updatedAt: new Date() });
    const updated = await db.keyResults.get(id);
    if (!updated) throw new Error('KeyResult not found after update');
    return updated;
  }

  async deleteKeyResult(id: string): Promise<void> {
    await db.transaction('rw', [db.keyResults, db.milestones, db.actionItems], async () => {
      await db.actionItems.where('keyResultId').equals(id).delete();
      await db.milestones.where('keyResultId').equals(id).delete();
      await db.keyResults.delete(id);
    });
  }

  // Milestones
  async getMilestonesByKeyResult(keyResultId: string): Promise<Milestone[]> {
    return await db.milestones.where('keyResultId').equals(keyResultId).sortBy('sortOrder');
  }

  async getMilestonesByObjective(objectiveId: string): Promise<Milestone[]> {
    return await db.milestones.where('objectiveId').equals(objectiveId).sortBy('sortOrder');
  }

  async getMilestone(id: string): Promise<Milestone | undefined> {
    return await db.milestones.get(id);
  }

  async createMilestone(milestone: Omit<Milestone, 'id' | 'createdAt' | 'updatedAt'>): Promise<Milestone> {
    const newMilestone: Milestone = {
      ...milestone,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.milestones.add(newMilestone);
    return newMilestone;
  }

  async updateMilestone(id: string, updates: Partial<Milestone>): Promise<Milestone> {
    await db.milestones.update(id, { ...updates, updatedAt: new Date() });
    const updated = await db.milestones.get(id);
    if (!updated) throw new Error('Milestone not found after update');
    return updated;
  }

  async deleteMilestone(id: string): Promise<void> {
    await db.milestones.delete(id);
  }

  // Action Items
  async getActionItems(keyResultId: string): Promise<ActionItem[]> {
    return await db.actionItems.where('keyResultId').equals(keyResultId).sortBy('sortOrder');
  }

  async getActionItem(id: string): Promise<ActionItem | undefined> {
    return await db.actionItems.get(id);
  }

  async createActionItem(actionItem: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<ActionItem> {
    const newActionItem: ActionItem = {
      ...actionItem,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.actionItems.add(newActionItem);
    return newActionItem;
  }

  async updateActionItem(id: string, updates: Partial<ActionItem>): Promise<ActionItem> {
    await db.actionItems.update(id, { ...updates, updatedAt: new Date() });
    const updated = await db.actionItems.get(id);
    if (!updated) throw new Error('ActionItem not found after update');
    return updated;
  }

  async deleteActionItem(id: string): Promise<void> {
    await db.actionItems.delete(id);
  }

  // Reordering
  async updateObjectiveOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    await db.transaction('rw', db.objectives, async () => {
      for (const update of updates) {
        await db.objectives.update(update.id, { sortOrder: update.sortOrder });
      }
    });
  }

  async updateKeyResultOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    await db.transaction('rw', db.keyResults, async () => {
      for (const update of updates) {
        await db.keyResults.update(update.id, { sortOrder: update.sortOrder });
      }
    });
  }

  async updateActionItemOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    await db.transaction('rw', db.actionItems, async () => {
      for (const update of updates) {
        await db.actionItems.update(update.id, { sortOrder: update.sortOrder });
      }
    });
  }

  // Import/Export
  async exportData(): Promise<string> {
    const data = {
      quarters: await db.quarters.toArray(),
      objectives: await db.objectives.toArray(),
      keyResults: await db.keyResults.toArray(),
      milestones: await db.milestones.toArray(),
      actionItems: await db.actionItems.toArray()
    };
    return JSON.stringify(data, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    await db.transaction('rw', [db.quarters, db.objectives, db.keyResults, db.milestones, db.actionItems], async () => {
      await db.quarters.clear();
      await db.objectives.clear();
      await db.keyResults.clear();
      await db.milestones.clear();
      await db.actionItems.clear();
      
      if (data.quarters?.length) await db.quarters.bulkAdd(data.quarters);
      if (data.objectives?.length) await db.objectives.bulkAdd(data.objectives);
      if (data.keyResults?.length) await db.keyResults.bulkAdd(data.keyResults);
      if (data.milestones?.length) await db.milestones.bulkAdd(data.milestones);
      if (data.actionItems?.length) await db.actionItems.bulkAdd(data.actionItems);
    });
  }
}

export const dexieDataService = new DexieDataService();
