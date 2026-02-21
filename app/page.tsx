"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { db } from "@/lib/data/dexie/db"
import { getCurrentQuarterInfo, getStatusColor, getStatusLabel, cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

export default function Dashboard() {
  const router = useRouter()
  const currentInfo = getCurrentQuarterInfo()
  
  // Try to find the current quarter in the DB
  const currentQuarter = useLiveQuery(() => 
    db.quarters.where({ year: currentInfo.year, quarter: currentInfo.quarter }).first()
  )

  const objectives = useLiveQuery(() => 
    currentQuarter ? db.objectives.where('quarterId').equals(currentQuarter.id).sortBy('sortOrder') : []
  )

  const keyResults = useLiveQuery(() => {
    if (!objectives || objectives.length === 0) return []
    const objIds = objectives.map(o => o.id)
    return db.keyResults.where('objectiveId').anyOf(objIds).toArray()
  }, [objectives])

  // In a real app we'd fetch these from the DB, but since Dexie has limited querying,
  // we'll fetch all items for the current quarter's KRs and filter in memory
  const allActionItems = useLiveQuery(() => {
    if (!keyResults || keyResults.length === 0) return []
    const krIds = keyResults.map(kr => kr.id)
    return db.actionItems.where('keyResultId').anyOf(krIds).toArray()
  }, [keyResults])

  if (currentQuarter === undefined) {
    return <DashboardSkeleton />
  }

  if (currentQuarter === null) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-4 text-center">
        <h2 className="text-2xl font-bold tracking-tight">No Quarter Planned Yet</h2>
        <p className="text-muted-foreground max-w-[500px]">
          You haven't set up planning for Q{currentInfo.quarter} {currentInfo.year}. 
          Create your first quarter to start tracking objectives and key results.
        </p>
        <Button onClick={() => router.push('/quarters')}>
          Go to Quarters
        </Button>
      </div>
    )
  }

  // Calculate overall progress
  let totalProgress = 0
  if (keyResults && keyResults.length > 0) {
    const krProgresses = keyResults.map(kr => {
      const progress = kr.targetValue === 0 ? 0 : (kr.currentValue / kr.targetValue) * 100
      return Math.min(Math.max(progress, 0), 100)
    })
    totalProgress = krProgresses.reduce((a, b) => a + b, 0) / krProgresses.length
  }

  const upcomingActionItems = (allActionItems || [])
    .filter(ai => !ai.completed)
    .sort((a, b) => {
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return a.dueDate.getTime() - b.dueDate.getTime()
    })
    .slice(0, 5)

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of Q{currentQuarter.quarter} {currentQuarter.year}
          </p>
        </div>
        <Button onClick={() => router.push(`/quarters/${currentQuarter.id}`)}>
          View Quarter Details
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-primary/10 bg-background/50 backdrop-blur-sm transition-all hover:shadow-md hover:border-primary/20 group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-primary">{totalProgress.toFixed(0)}%</div>
            <Progress value={totalProgress} className="mt-3 h-2 w-full bg-primary/10" />
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:shadow-md hover:border-border group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Objectives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{objectives?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Active in current quarter</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:shadow-md hover:border-border group">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Key Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{keyResults?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Measurable outcomes</p>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:shadow-md hover:border-border group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Action Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">
              {allActionItems?.filter(ai => ai.completed).length || 0} <span className="text-muted-foreground text-xl font-normal">/ {allActionItems?.length || 0}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Completed tasks</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border/50 bg-background/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Objectives Focus</CardTitle>
            <CardDescription>Your main goals for this quarter.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!objectives || objectives.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-xl border-muted">
                <div className="bg-muted p-3 rounded-full mb-3">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-1">No Objectives</h3>
                <p className="text-sm text-muted-foreground mb-4 max-w-sm">You haven't defined any objectives for this quarter yet.</p>
                <Button size="sm" onClick={() => router.push(`/quarters/${currentQuarter.id}`)}>Set Objectives</Button>
              </div>
            ) : (
              objectives.map(objective => {
                const krs = keyResults?.filter(kr => kr.objectiveId === objective.id) || []
                let progress = 0
                if (krs.length > 0) {
                  const krProgresses = krs.map(kr => {
                    const p = kr.targetValue === 0 ? 0 : (kr.currentValue / kr.targetValue) * 100
                    return Math.min(Math.max(p, 0), 100)
                  })
                  progress = krProgresses.reduce((a, b) => a + b, 0) / krProgresses.length
                }

                return (
                  <div key={objective.id} className="group flex flex-col gap-2 rounded-xl border border-border/40 bg-muted/20 p-4 transition-all hover:bg-muted/40">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="font-semibold text-foreground/90">{objective.title}</span>
                        <div className="flex items-center gap-2">
                          <span className={cn("px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold", getStatusColor(objective.status))}>
                            {getStatusLabel(objective.status)}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-lg font-bold text-primary">{progress.toFixed(0)}%</span>
                      </div>
                    </div>
                    <Progress value={progress} className="h-1.5 w-full bg-muted mt-2" />
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3 border-border/50 bg-background/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Priority Action Items</CardTitle>
            <CardDescription>Tasks that need your attention.</CardDescription>
          </CardHeader>
          <CardContent>
            {!upcomingActionItems || upcomingActionItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-xl border-muted">
                <p className="text-sm text-muted-foreground">You are all caught up!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingActionItems.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-border/40 bg-card hover:bg-accent transition-colors">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium leading-none">{item.title}</span>
                      {item.dueDate && (
                        <span className="text-xs font-medium text-muted-foreground">
                          Due: {item.dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                    <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}

function DashboardSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
        <Card className="lg:col-span-4">
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
