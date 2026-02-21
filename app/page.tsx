"use client"

import { useState, useMemo } from "react"
import { Plus, TrendingUp, Target, BarChart3, CheckCircle2, ArrowRight, Calendar, Filter } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase } from "@/lib/data/supabase/client"
import { useSupabaseQuery } from "@/lib/data/supabase/use-supabase-query"
import { rowToQuarter, rowToObjective, rowToKeyResult, rowToActionItem } from "@/lib/data/supabase/mapping"
import { useData } from "@/lib/data/provider"
import { getCurrentQuarterInfo, getStatusColor, getStatusLabel, cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

const statCards = [
  { key: "progress", label: "Overall Progress", icon: TrendingUp, gradient: "from-primary/10 to-primary/5", iconColor: "text-primary" },
  { key: "objectives", label: "Objectives", icon: Target, gradient: "from-blue-500/10 to-blue-500/5", iconColor: "text-blue-500" },
  { key: "keyResults", label: "Key Results", icon: BarChart3, gradient: "from-amber-500/10 to-amber-500/5", iconColor: "text-amber-500" },
  { key: "actions", label: "Action Items", icon: CheckCircle2, gradient: "from-emerald-500/10 to-emerald-500/5", iconColor: "text-emerald-500" },
]

export default function Dashboard() {
  const router = useRouter()
  const { updateActionItem } = useData()
  const currentInfo = getCurrentQuarterInfo()

  const [selectedYear, setSelectedYear] = useState<number>(currentInfo.year)
  const [selectedQuarterNum, setSelectedQuarterNum] = useState<number>(currentInfo.quarter)

  const allQuarters = useSupabaseQuery({
    queryFn: async () => {
      const { data, error } = await supabase.from('quarters').select('*').order('year', { ascending: false }).order('quarter', { ascending: false });
      if (error) throw error;
      return (data || []).map(rowToQuarter);
    },
    tables: ['quarters'],
  })

  const { availableYears, availableQuartersForYear } = useMemo(() => {
    if (!allQuarters || allQuarters.length === 0) {
      return { availableYears: [], availableQuartersForYear: [] }
    }

    const years = [...new Set(allQuarters.map(q => q.year))].sort((a, b) => b - a)
    const quartersForYear = allQuarters
      .filter(q => q.year === selectedYear)
      .map(q => q.quarter)
      .sort((a, b) => a - b)

    return { availableYears: years, availableQuartersForYear: quartersForYear }
  }, [allQuarters, selectedYear])

  const selectedQuarter = useSupabaseQuery({
    queryFn: async () => {
      const { data, error } = await supabase.from('quarters').select('*').eq('year', selectedYear).eq('quarter', selectedQuarterNum).maybeSingle();
      if (error) throw error;
      return data ? rowToQuarter(data) : null;
    },
    tables: ['quarters'],
    deps: [selectedYear, selectedQuarterNum],
  })

  const objectives = useSupabaseQuery({
    queryFn: async () => {
      if (!selectedQuarter) return [];
      const { data, error } = await supabase.from('objectives').select('*').eq('quarter_id', selectedQuarter.id).order('sort_order');
      if (error) throw error;
      return (data || []).map(rowToObjective);
    },
    tables: ['objectives'],
    deps: [selectedQuarter?.id],
    enabled: !!selectedQuarter,
  })

  const keyResults = useSupabaseQuery({
    queryFn: async () => {
      if (!objectives || objectives.length === 0) return [];
      const objIds = objectives.map(o => o.id);
      const { data, error } = await supabase.from('key_results').select('*').in('objective_id', objIds);
      if (error) throw error;
      return (data || []).map(rowToKeyResult);
    },
    tables: ['key_results'],
    deps: [objectives?.map(o => o.id).join(',')],
    enabled: !!objectives && objectives.length > 0,
  })

  const allActionItems = useSupabaseQuery({
    queryFn: async () => {
      if (!keyResults || keyResults.length === 0) return [];
      const krIds = keyResults.map(kr => kr.id);
      const { data, error } = await supabase.from('action_items').select('*').in('key_result_id', krIds);
      if (error) throw error;
      return (data || []).map(rowToActionItem);
    },
    tables: ['action_items'],
    deps: [keyResults?.map(kr => kr.id).join(',')],
    enabled: !!keyResults && keyResults.length > 0,
  })

  if (allQuarters === undefined) {
    return <DashboardSkeleton />
  }

  if (allQuarters.length === 0) {
    return (
      <div className="flex h-[75vh] flex-col items-center justify-center gap-6 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl scale-150" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
            <Calendar className="h-10 w-10 text-primary/60" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">No Quarters Planned Yet</h2>
          <p className="text-muted-foreground max-w-md leading-relaxed">
            Create your first quarter to start tracking objectives, key results, and action items.
          </p>
        </div>
        <Button onClick={() => router.push('/quarters')} size="lg" className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          Get Started <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  const handleYearChange = (year: string) => {
    const numYear = Number(year)
    setSelectedYear(numYear)
    const quartersForNewYear = allQuarters
      .filter(q => q.year === numYear)
      .map(q => q.quarter)
      .sort((a, b) => a - b)
    if (quartersForNewYear.length > 0 && !quartersForNewYear.includes(selectedQuarterNum as 1 | 2 | 3 | 4)) {
      setSelectedQuarterNum(quartersForNewYear[0])
    }
  }

  let totalProgress = 0
  if (keyResults && keyResults.length > 0) {
    const krProgresses = keyResults.map(kr => {
      const tasks = (allActionItems || []).filter(ai => ai.keyResultId === kr.id)
      if (tasks.length === 0) return 0
      const completed = tasks.filter(t => t.completed).length
      return (completed / tasks.length) * 100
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

  const statValues = {
    progress: totalProgress,
    objectives: objectives?.length || 0,
    keyResults: keyResults?.length || 0,
    actions: allActionItems?.length || 0,
    completedActions: allActionItems?.filter(ai => ai.completed).length || 0,
  }

  const isCurrentQuarter = selectedYear === currentInfo.year && selectedQuarterNum === currentInfo.quarter
  const quarterExists = selectedQuarter !== null && selectedQuarter !== undefined

  return (
    <>
      {/* Page Header with Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              {quarterExists
                ? `Overview of Q${selectedQuarterNum} ${selectedYear}`
                : `No data for Q${selectedQuarterNum} ${selectedYear}`
              }
            </p>
          </div>
          {quarterExists && (
            <Button
              onClick={() => router.push(`/quarters/${selectedQuarter.id}`)}
              variant="outline"
              className="rounded-xl border-border/60 hover:bg-accent gap-2 w-full sm:w-auto"
            >
              View Quarter Details <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Quarter & Year Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            <span className="font-medium">Filters</span>
          </div>
          <Select value={String(selectedYear)} onValueChange={handleYearChange}>
            <SelectTrigger className="w-[100px] rounded-xl border-border/60 bg-background">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map(year => (
                <SelectItem key={year} value={String(year)}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-background p-1">
            {([1, 2, 3, 4] as const).map(q => {
              const hasData = availableQuartersForYear.includes(q)
              return (
                <button
                  key={q}
                  onClick={() => hasData && setSelectedQuarterNum(q)}
                  disabled={!hasData}
                  className={cn(
                    "relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200",
                    selectedQuarterNum === q && hasData
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : hasData
                        ? "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                        : "text-muted-foreground/30 cursor-not-allowed"
                  )}
                >
                  Q{q}
                  {q === currentInfo.quarter && selectedYear === currentInfo.year && (
                    <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </button>
              )
            })}
          </div>
          {isCurrentQuarter && (
            <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">
              Current
            </span>
          )}
        </div>
      </div>

      {/* No data for selected quarter */}
      {!quarterExists ? (
        <Card className="flex flex-col items-center justify-center p-8 sm:p-12 text-center border-dashed border-2 border-border/50 bg-card/50">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
            <Calendar className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Data for Q{selectedQuarterNum} {selectedYear}</h3>
          <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
            This quarter hasn&apos;t been set up yet. Create it from the Quarters page to start planning.
          </p>
          <Button onClick={() => router.push('/quarters')} className="rounded-xl gap-2">
            Go to Quarters <ArrowRight className="h-4 w-4" />
          </Button>
        </Card>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {statCards.map((stat, i) => {
              const Icon = stat.icon
              return (
                <Card
                  key={stat.key}
                  className={cn(
                    "group relative overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-md hover:border-border/60 hover:-translate-y-0.5",
                    `animate-fade-in-up stagger-${i + 1}`,
                  )}
                  style={{ opacity: 0 }}
                >
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300", stat.gradient)} />
                  <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-4 sm:px-6 sm:pt-6">
                    <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">{stat.label}</CardTitle>
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br", stat.gradient)}>
                      <Icon className={cn("h-4 w-4", stat.iconColor)} />
                    </div>
                  </CardHeader>
                  <CardContent className="relative px-4 pb-4 sm:px-6 sm:pb-6">
                    {stat.key === "progress" ? (
                      <>
                        <div className="text-2xl font-bold tracking-tight sm:text-3xl">{totalProgress.toFixed(0)}%</div>
                        <Progress value={totalProgress} className="mt-3 h-1.5" />
                      </>
                    ) : stat.key === "actions" ? (
                      <>
                        <div className="text-2xl font-bold tracking-tight sm:text-3xl">
                          {statValues.completedActions}
                          <span className="text-base font-normal text-muted-foreground sm:text-lg"> / {statValues.actions}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1.5">Completed tasks</p>
                      </>
                    ) : (
                      <>
                        <div className="text-2xl font-bold tracking-tight sm:text-3xl">
                          {stat.key === "objectives" ? statValues.objectives : statValues.keyResults}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1.5">
                          {stat.key === "objectives" ? "Active this quarter" : "Measurable outcomes"}
                        </p>
                      </>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-7">
            {/* Objectives Focus */}
            <Card className="lg:col-span-4 border-border/40 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold sm:text-xl">Objectives Focus</CardTitle>
                <CardDescription>Your main goals for Q{selectedQuarterNum} {selectedYear}.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!objectives || objectives.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-2xl border-border/50">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted mb-3">
                      <Plus className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold mb-1">No Objectives</h3>
                    <p className="text-sm text-muted-foreground mb-4 max-w-xs">You haven&apos;t defined any objectives for this quarter yet.</p>
                    <Button size="sm" onClick={() => router.push(`/quarters/${selectedQuarter.id}`)} className="rounded-xl">Set Objectives</Button>
                  </div>
                ) : (
                  objectives.map(objective => {
                    const krs = keyResults?.filter(kr => kr.objectiveId === objective.id) || []
                    let progress = 0
                    if (krs.length > 0) {
                      const krProgresses = krs.map(kr => {
                        const tasks = (allActionItems || []).filter(ai => ai.keyResultId === kr.id)
                        if (tasks.length === 0) return 0
                        const completed = tasks.filter(t => t.completed).length
                        return (completed / tasks.length) * 100
                      })
                      progress = krProgresses.reduce((a, b) => a + b, 0) / krProgresses.length
                    }

                    return (
                      <div
                        key={objective.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => router.push(`/quarters/${selectedQuarter.id}`)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') router.push(`/quarters/${selectedQuarter.id}`) }}
                        className="group flex flex-col gap-3 rounded-xl border border-border/40 bg-muted/20 p-4 transition-all duration-200 hover:bg-muted/40 hover:border-border/60 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                            <span className="font-semibold text-sm leading-snug sm:text-base truncate">{objective.title}</span>
                            <span className={cn("self-start px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold", getStatusColor(objective.status))}>
                              {getStatusLabel(objective.status)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-lg font-bold text-primary">{progress.toFixed(0)}%</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
            
            {/* Priority Action Items */}
            <Card className="lg:col-span-3 border-border/40 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold sm:text-xl">Priority Actions</CardTitle>
                <CardDescription>Tasks that need your attention.</CardDescription>
              </CardHeader>
              <CardContent>
                {!upcomingActionItems || upcomingActionItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-2xl border-border/50">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 mb-3">
                      <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium">You&apos;re all caught up!</p>
                    <p className="text-xs text-muted-foreground mt-1">No pending tasks right now.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {upcomingActionItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border/40 bg-background/50 hover:bg-accent/50 transition-all duration-200">
                        <Checkbox
                          checked={item.completed}
                          onCheckedChange={(checked) => {
                            updateActionItem(item.id, {
                              completed: checked === true,
                              completedAt: checked === true ? new Date() : undefined
                            })
                          }}
                          className="h-4 w-4 rounded-[5px] shrink-0"
                        />
                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <span className={cn(
                            "text-sm font-medium leading-tight truncate transition-all",
                            item.completed ? "line-through text-muted-foreground" : ""
                          )}>
                            {item.title}
                          </span>
                          {item.dueDate && (
                            <span className="text-xs text-muted-foreground">
                              Due {item.dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  )
}

function DashboardSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <div className="flex items-center gap-3 mt-2">
        <Skeleton className="h-9 w-[100px] rounded-xl" />
        <Skeleton className="h-9 w-[180px] rounded-xl" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-border/40">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-4 sm:px-6 sm:pt-6">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </CardHeader>
            <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-1.5 w-full rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border/40">
          <CardHeader>
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border/40 p-4 space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3 border-border/40">
          <CardHeader>
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between items-center rounded-xl border border-border/40 p-3">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-4 w-4 rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
