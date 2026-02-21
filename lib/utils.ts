import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Status } from "./data/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isLocalDev(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname;
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

export function getCurrentQuarterInfo() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const quarter = Math.floor(month / 3) + 1 as 1 | 2 | 3 | 4
  
  const startMonth = (quarter - 1) * 3
  const startDate = new Date(year, startMonth, 1)
  const endDate = new Date(year, startMonth + 3, 0)
  
  return { year, quarter, startDate, endDate }
}

export function getStatusColor(status: string) {
  switch (status) {
    case 'on_track': return 'bg-green-500/15 text-green-700 dark:text-green-400'
    case 'at_risk': return 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
    case 'off_track': return 'bg-red-500/15 text-red-700 dark:text-red-400'
    default: return 'bg-slate-500/15 text-slate-700 dark:text-slate-400'
  }
}

export function getStatusLabel(status: string) {
  switch (status) {
    case 'on_track': return 'On Track'
    case 'at_risk': return 'At Risk'
    case 'off_track': return 'Off Track'
    default: return 'Unknown'
  }
}

const STATUS_CYCLE: Status[] = ['on_track', 'at_risk', 'off_track']

export function getNextStatus(current: Status): Status {
  const idx = STATUS_CYCLE.indexOf(current)
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
}

export function calculateKrProgress(
  actionItems: { keyResultId: string; completed: boolean }[],
  keyResultId: string
): number {
  const tasks = actionItems.filter(ai => ai.keyResultId === keyResultId)
  if (tasks.length === 0) return 0
  return (tasks.filter(t => t.completed).length / tasks.length) * 100
}

export function calculateObjectiveProgress(
  keyResults: { id: string }[],
  actionItems: { keyResultId: string; completed: boolean }[]
): number {
  if (keyResults.length === 0) return 0
  const total = keyResults.reduce(
    (sum, kr) => sum + calculateKrProgress(actionItems, kr.id),
    0
  )
  return total / keyResults.length
}
