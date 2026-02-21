"use client"

import { useState } from "react"
import { CalendarDays, ChevronDown, MoreVertical, Trash, ArrowRight, Pencil } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useDataQuery } from "@/lib/data/use-data-query"
import { useData } from "@/lib/data/provider"
import { CreateQuarterDialog } from "@/components/quarters/create-quarter-dialog"
import { EditQuarterDialog } from "@/components/quarters/edit-quarter-dialog"
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import type { Quarter } from "@/lib/data/types"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

export default function QuartersPage() {
  const dataService = useData()
  const { deleteQuarter } = dataService
  const [expandedQuarters, setExpandedQuarters] = useState<Record<string, boolean>>({})
  const [editQuarter, setEditQuarter] = useState<Quarter | null>(null)
  const [confirmState, setConfirmState] = useState<{
    open: boolean; title: string; description: string; confirmLabel: string;
    onConfirm: () => Promise<void>;
  }>({ open: false, title: "", description: "", confirmLabel: "", onConfirm: async () => {} })
  
  const quarters = useDataQuery({
    queryFn: () => dataService.getQuarters(),
    tables: ['quarters'],
  })

  const allObjectives = useDataQuery({
    queryFn: async () => {
      if (!quarters || quarters.length === 0) return [];
      const results = await Promise.all(quarters.map(q => dataService.getObjectives(q.id)));
      return results.flat();
    },
    tables: ['objectives'],
    deps: [quarters?.map(q => q.id).join(',')],
    enabled: !!quarters && quarters.length > 0,
  })

  if (quarters === undefined) {
    return <QuartersSkeleton />
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Quarters</h1>
          <p className="text-sm text-muted-foreground">
            Manage your quarterly plans and OKRs
          </p>
        </div>
        <CreateQuarterDialog />
      </div>

      {quarters.length === 0 ? (
        <div className="flex h-[60vh] flex-col items-center justify-center gap-6 text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl scale-150" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
              <CalendarDays className="h-10 w-10 text-primary/60" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">No Quarters Found</h2>
            <p className="text-muted-foreground max-w-md leading-relaxed">
              You haven&apos;t set up any quarterly plans yet. 
              Create your first quarter to start tracking your objectives.
            </p>
          </div>
          <CreateQuarterDialog />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quarters.map((quarter, i) => {
            const quarterObjectives = allObjectives?.filter(o => o.quarterId === quarter.id) || []
            
            return (
              <Card
                key={quarter.id}
                className={cn(
                  "group flex flex-col overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5",
                  "animate-fade-in-up",
                )}
                style={{ opacity: 0, animationDelay: `${i * 0.05}s` }}
              >
                <div className="h-1 w-full bg-gradient-to-r from-primary/50 via-primary/20 to-transparent" />
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-xl font-bold tracking-tight sm:text-2xl">
                      Q{quarter.quarter} <span className="text-muted-foreground font-medium">{quarter.year}</span>
                    </CardTitle>
                    <CardDescription className="mt-1 text-xs sm:text-sm">
                      {format(quarter.startDate, 'MMM d')} – {format(quarter.endDate, 'MMM d, yyyy')}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditQuarter(quarter)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Quarter
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          setConfirmState({
                            open: true,
                            title: "Delete Quarter",
                            description: `Delete Q${quarter.quarter} ${quarter.year} and all its objectives, key results, and tasks? This action cannot be undone.`,
                            confirmLabel: "Delete Quarter",
                            onConfirm: async () => {
                              try {
                                await deleteQuarter(quarter.id)
                                toast.success("Quarter deleted")
                              } catch {
                                toast.error("Failed to delete quarter")
                              }
                            },
                          })
                        }}
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Quarter
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="flex-1 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setExpandedQuarters(prev => ({ ...prev, [quarter.id]: !prev[quarter.id] }))
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-1.5 -m-1.5 transition-colors hover:bg-accent/50"
                    disabled={quarterObjectives.length === 0}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-sm shrink-0">
                      {quarterObjectives.length}
                    </div>
                    <span className="text-sm text-muted-foreground font-medium flex-1 text-left">
                      {quarterObjectives.length === 1 ? 'Objective' : 'Objectives'} planned
                    </span>
                    {quarterObjectives.length > 0 && (
                      <ChevronDown className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform duration-200",
                        expandedQuarters[quarter.id] && "rotate-180"
                      )} />
                    )}
                  </button>
                  {expandedQuarters[quarter.id] && quarterObjectives.length > 0 && (
                    <div className="mt-3 space-y-1.5 pl-1">
                      {quarterObjectives.map((obj) => (
                        <div
                          key={obj.id}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm bg-muted/50"
                        >
                          <div className={cn(
                            "h-2 w-2 rounded-full shrink-0",
                            obj.status === 'on_track' && "bg-emerald-500",
                            obj.status === 'at_risk' && "bg-amber-500",
                            obj.status === 'off_track' && "bg-red-500",
                          )} />
                          <span className="truncate text-foreground/80">{obj.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-4 border-t border-border/30">
                  <Button asChild variant="ghost" className="w-full justify-between rounded-xl hover:bg-primary/5 hover:text-primary transition-colors">
                    <Link href={`/quarters/${quarter.id}`}>
                      <span>View Details</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      {editQuarter && (
        <EditQuarterDialog
          open={!!editQuarter}
          onOpenChange={(open) => { if (!open) setEditQuarter(null) }}
          quarter={editQuarter}
        />
      )}

      <ConfirmDialog
        open={confirmState.open}
        onOpenChange={(open) => setConfirmState(s => ({ ...s, open }))}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant="destructive"
        onConfirm={confirmState.onConfirm}
      />
    </>
  )
}

function QuartersSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="flex flex-col border-border/40">
            <div className="h-1 w-full bg-muted" />
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <Skeleton className="h-7 w-24 mb-2" />
                <Skeleton className="h-4 w-36" />
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <Skeleton className="h-4 w-28" />
              </div>
            </CardContent>
            <CardFooter className="pt-4 border-t border-border/30">
              <Skeleton className="h-10 w-full rounded-xl" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  )
}
