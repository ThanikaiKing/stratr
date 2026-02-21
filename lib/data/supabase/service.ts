import { DataService } from '../service';
import { Quarter, Objective, KeyResult, Milestone, ActionItem } from '../types';
import { supabase } from './client';
import {
  rowToQuarter, rowToObjective, rowToKeyResult, rowToMilestone, rowToActionItem,
  quarterToRow, objectiveToRow, keyResultToRow, milestoneToRow, actionItemToRow,
} from './mapping';

async function getUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return user.id;
}

export class SupabaseDataService implements DataService {
  // --- Quarters ---

  async getQuarters(): Promise<Quarter[]> {
    const { data, error } = await supabase
      .from('quarters')
      .select('*')
      .order('year', { ascending: false })
      .order('quarter', { ascending: false });
    if (error) throw error;
    return (data || []).map(rowToQuarter);
  }

  async getQuarter(id: string): Promise<Quarter | undefined> {
    const { data, error } = await supabase
      .from('quarters')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToQuarter(data) : undefined;
  }

  async createQuarter(quarter: Omit<Quarter, 'id' | 'createdAt' | 'updatedAt'>): Promise<Quarter> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('quarters')
      .insert(quarterToRow({ ...quarter, userId }))
      .select()
      .single();
    if (error) throw error;
    return rowToQuarter(data);
  }

  async updateQuarter(id: string, updates: Partial<Quarter>): Promise<Quarter> {
    const { data, error } = await supabase
      .from('quarters')
      .update({ ...quarterToRow(updates), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return rowToQuarter(data);
  }

  async deleteQuarter(id: string): Promise<void> {
    const { error } = await supabase.from('quarters').delete().eq('id', id);
    if (error) throw error;
  }

  // --- Objectives ---

  async getObjectives(quarterId: string): Promise<Objective[]> {
    const { data, error } = await supabase
      .from('objectives')
      .select('*')
      .eq('quarter_id', quarterId)
      .order('sort_order');
    if (error) throw error;
    return (data || []).map(rowToObjective);
  }

  async getObjective(id: string): Promise<Objective | undefined> {
    const { data, error } = await supabase
      .from('objectives')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToObjective(data) : undefined;
  }

  async createObjective(objective: Omit<Objective, 'id' | 'createdAt' | 'updatedAt'>): Promise<Objective> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('objectives')
      .insert(objectiveToRow({ ...objective, userId }))
      .select()
      .single();
    if (error) throw error;
    return rowToObjective(data);
  }

  async updateObjective(id: string, updates: Partial<Objective>): Promise<Objective> {
    const { data, error } = await supabase
      .from('objectives')
      .update({ ...objectiveToRow(updates), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return rowToObjective(data);
  }

  async deleteObjective(id: string): Promise<void> {
    const { error } = await supabase.from('objectives').delete().eq('id', id);
    if (error) throw error;
  }

  // --- Key Results ---

  async getKeyResults(objectiveId: string): Promise<KeyResult[]> {
    const { data, error } = await supabase
      .from('key_results')
      .select('*')
      .eq('objective_id', objectiveId)
      .order('sort_order');
    if (error) throw error;
    return (data || []).map(rowToKeyResult);
  }

  async getKeyResult(id: string): Promise<KeyResult | undefined> {
    const { data, error } = await supabase
      .from('key_results')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToKeyResult(data) : undefined;
  }

  async createKeyResult(keyResult: Omit<KeyResult, 'id' | 'createdAt' | 'updatedAt'>): Promise<KeyResult> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('key_results')
      .insert(keyResultToRow({ ...keyResult, userId }))
      .select()
      .single();
    if (error) throw error;
    return rowToKeyResult(data);
  }

  async updateKeyResult(id: string, updates: Partial<KeyResult>): Promise<KeyResult> {
    const { data, error } = await supabase
      .from('key_results')
      .update({ ...keyResultToRow(updates), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return rowToKeyResult(data);
  }

  async deleteKeyResult(id: string): Promise<void> {
    const { error } = await supabase.from('key_results').delete().eq('id', id);
    if (error) throw error;
  }

  // --- Milestones ---

  async getMilestonesByKeyResult(keyResultId: string): Promise<Milestone[]> {
    const { data, error } = await supabase
      .from('milestones')
      .select('*')
      .eq('key_result_id', keyResultId)
      .order('sort_order');
    if (error) throw error;
    return (data || []).map(rowToMilestone);
  }

  async getMilestonesByObjective(objectiveId: string): Promise<Milestone[]> {
    const { data, error } = await supabase
      .from('milestones')
      .select('*')
      .eq('objective_id', objectiveId)
      .order('sort_order');
    if (error) throw error;
    return (data || []).map(rowToMilestone);
  }

  async getMilestone(id: string): Promise<Milestone | undefined> {
    const { data, error } = await supabase
      .from('milestones')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToMilestone(data) : undefined;
  }

  async createMilestone(milestone: Omit<Milestone, 'id' | 'createdAt' | 'updatedAt'>): Promise<Milestone> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('milestones')
      .insert(milestoneToRow({ ...milestone, userId }))
      .select()
      .single();
    if (error) throw error;
    return rowToMilestone(data);
  }

  async updateMilestone(id: string, updates: Partial<Milestone>): Promise<Milestone> {
    const { data, error } = await supabase
      .from('milestones')
      .update({ ...milestoneToRow(updates), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return rowToMilestone(data);
  }

  async deleteMilestone(id: string): Promise<void> {
    const { error } = await supabase.from('milestones').delete().eq('id', id);
    if (error) throw error;
  }

  // --- Action Items ---

  async getActionItems(keyResultId: string): Promise<ActionItem[]> {
    const { data, error } = await supabase
      .from('action_items')
      .select('*')
      .eq('key_result_id', keyResultId)
      .order('sort_order');
    if (error) throw error;
    return (data || []).map(rowToActionItem);
  }

  async getActionItem(id: string): Promise<ActionItem | undefined> {
    const { data, error } = await supabase
      .from('action_items')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToActionItem(data) : undefined;
  }

  async createActionItem(actionItem: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<ActionItem> {
    const userId = await getUserId();
    const { data, error } = await supabase
      .from('action_items')
      .insert(actionItemToRow({ ...actionItem, userId }))
      .select()
      .single();
    if (error) throw error;
    return rowToActionItem(data);
  }

  async updateActionItem(id: string, updates: Partial<ActionItem>): Promise<ActionItem> {
    const { data, error } = await supabase
      .from('action_items')
      .update({ ...actionItemToRow(updates), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return rowToActionItem(data);
  }

  async deleteActionItem(id: string): Promise<void> {
    const { error } = await supabase.from('action_items').delete().eq('id', id);
    if (error) throw error;
  }

  // --- Reordering ---

  async updateObjectiveOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    const promises = updates.map(u =>
      supabase.from('objectives').update({ sort_order: u.sortOrder, updated_at: new Date().toISOString() }).eq('id', u.id)
    );
    const results = await Promise.all(promises);
    const err = results.find(r => r.error);
    if (err?.error) throw err.error;
  }

  async updateKeyResultOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    const promises = updates.map(u =>
      supabase.from('key_results').update({ sort_order: u.sortOrder, updated_at: new Date().toISOString() }).eq('id', u.id)
    );
    const results = await Promise.all(promises);
    const err = results.find(r => r.error);
    if (err?.error) throw err.error;
  }

  async updateActionItemOrders(updates: { id: string; sortOrder: number }[]): Promise<void> {
    const promises = updates.map(u =>
      supabase.from('action_items').update({ sort_order: u.sortOrder, updated_at: new Date().toISOString() }).eq('id', u.id)
    );
    const results = await Promise.all(promises);
    const err = results.find(r => r.error);
    if (err?.error) throw err.error;
  }

  // --- Import/Export ---

  async exportData(): Promise<string> {
    const [quarters, objectives, keyResults, milestones, actionItems] = await Promise.all([
      supabase.from('quarters').select('*'),
      supabase.from('objectives').select('*'),
      supabase.from('key_results').select('*'),
      supabase.from('milestones').select('*'),
      supabase.from('action_items').select('*'),
    ]);

    return JSON.stringify({
      quarters: (quarters.data || []).map(rowToQuarter),
      objectives: (objectives.data || []).map(rowToObjective),
      keyResults: (keyResults.data || []).map(rowToKeyResult),
      milestones: (milestones.data || []).map(rowToMilestone),
      actionItems: (actionItems.data || []).map(rowToActionItem),
    }, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    const userId = await getUserId();
    const data = JSON.parse(jsonData);

    // Clear existing data (order matters for FK constraints)
    await supabase.from('action_items').delete().neq('id', '');
    await supabase.from('milestones').delete().neq('id', '');
    await supabase.from('key_results').delete().neq('id', '');
    await supabase.from('objectives').delete().neq('id', '');
    await supabase.from('quarters').delete().neq('id', '');

    if (data.quarters?.length) {
      const rows = data.quarters.map((q: Quarter) => ({
        id: q.id,
        user_id: userId,
        year: q.year,
        quarter: q.quarter,
        start_date: new Date(q.startDate).toISOString(),
        end_date: new Date(q.endDate).toISOString(),
        created_at: new Date(q.createdAt).toISOString(),
        updated_at: new Date(q.updatedAt).toISOString(),
      }));
      const { error } = await supabase.from('quarters').insert(rows);
      if (error) throw error;
    }

    if (data.objectives?.length) {
      const rows = data.objectives.map((o: Objective) => ({
        id: o.id,
        user_id: userId,
        quarter_id: o.quarterId,
        title: o.title,
        description: o.description || null,
        status: o.status,
        sort_order: o.sortOrder,
        created_at: new Date(o.createdAt).toISOString(),
        updated_at: new Date(o.updatedAt).toISOString(),
      }));
      const { error } = await supabase.from('objectives').insert(rows);
      if (error) throw error;
    }

    if (data.keyResults?.length) {
      const rows = data.keyResults.map((kr: KeyResult) => ({
        id: kr.id,
        user_id: userId,
        objective_id: kr.objectiveId,
        title: kr.title,
        target_value: kr.targetValue,
        current_value: kr.currentValue,
        unit: kr.unit,
        status: kr.status,
        sort_order: kr.sortOrder,
        created_at: new Date(kr.createdAt).toISOString(),
        updated_at: new Date(kr.updatedAt).toISOString(),
      }));
      const { error } = await supabase.from('key_results').insert(rows);
      if (error) throw error;
    }

    if (data.milestones?.length) {
      const rows = data.milestones.map((m: Milestone) => ({
        id: m.id,
        user_id: userId,
        key_result_id: m.keyResultId || null,
        objective_id: m.objectiveId || null,
        title: m.title,
        due_date: m.dueDate ? new Date(m.dueDate).toISOString() : null,
        completed_at: m.completedAt ? new Date(m.completedAt).toISOString() : null,
        sort_order: m.sortOrder,
        created_at: new Date(m.createdAt).toISOString(),
        updated_at: new Date(m.updatedAt).toISOString(),
      }));
      const { error } = await supabase.from('milestones').insert(rows);
      if (error) throw error;
    }

    if (data.actionItems?.length) {
      const rows = data.actionItems.map((ai: ActionItem) => ({
        id: ai.id,
        user_id: userId,
        key_result_id: ai.keyResultId,
        title: ai.title,
        completed: ai.completed,
        due_date: ai.dueDate ? new Date(ai.dueDate).toISOString() : null,
        completed_at: ai.completedAt ? new Date(ai.completedAt).toISOString() : null,
        sort_order: ai.sortOrder,
        created_at: new Date(ai.createdAt).toISOString(),
        updated_at: new Date(ai.updatedAt).toISOString(),
      }));
      const { error } = await supabase.from('action_items').insert(rows);
      if (error) throw error;
    }
  }
}

export const supabaseDataService = new SupabaseDataService();
