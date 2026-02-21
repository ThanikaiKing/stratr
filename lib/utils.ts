import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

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
