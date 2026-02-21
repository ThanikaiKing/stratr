"use client"

import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, MoreVertical, Trash, Target, ArrowLeft, ArrowRightLeft, GripVertical } from "lucide-react"
import Link from "next/link"
import React, { useState, useCallback } from "react"
import { format } from "date-fns"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  useSortable,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDataQuery } from "@/lib/data/use-data-query"
import { useData } from "@/lib/data/provider"
import { getStatusColor, getStatusLabel, cn } from "@/lib/utils"
import type { ActionItem, Quarter } from "@/lib/data/types"

import { CreateObjectiveDialog } from "@/components/objectives/create-objective-dialog"
import { MoveObjectiveDialog } from "@/components/objectives/move-objective-dialog"
import { CreateKeyResultDialog } from "@/components/key-results/create-kr-dialog"
import { CreateActionItemDialog } from "@/components/action-items/create-task-dialog"

export default function QuarterDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const dataService = useData()
  const { deleteQuarter, deleteObjective, deleteKeyResult, deleteActionItem, updateActionItem, updateObjective, updateActionItemOrders } = dataService
  
  const [moveDialogOpen, setMoveDialogOpen] = useState(false)
  const [moveObjectiveId, setMoveObjectiveId] = useState<string | null>(null)
  const [moveObjectiveTitle, setMoveObjectiveTitle] = useState("")

  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(PointerSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const allQuarters = useDataQuery({
    queryFn: () => dataService.getQuarters(),
    tables: ['quarters'],
    deps: [],
  })

  const quarter = useDataQuery({
    queryFn: async () => {
      const q = await dataService.getQuarter(params.id);
      return q ?? null;
    },
    tables: ['quarters'],
    deps: [params.id],
  })

  const objectives = useDataQuery({
    queryFn: () => dataService.getObjectives(params.id),
    tables: ['objectives'],
    deps: [params.id],
  })

  const keyResults = useDataQuery({
    queryFn: async () => {
      if (!objectives || objectives.length === 0) return [];
      const results = await Promise.all(objectives.map(o => dataService.getKeyResults(o.id)));
      return results.flat();
    },
    tables: ['key_results'],
    deps: [objectives?.map(o => o.id).join(',')],
    enabled: !!objectives && objectives.length > 0,
  })

  const actionItems = useDataQuery({
    queryFn: async () => {
      if (!keyResults || keyResults.length === 0) return [];
      const results = await Promise.all(keyResults.map(kr => dataService.getActionItems(kr.id)));
      return results.flat();
    },
    tables: ['action_items'],
    deps: [keyResults?.map(kr => kr.id).join(',')],
    enabled: !!keyResults && keyResults.length > 0,
  })

  if (quarter === undefined || objectives === undefined) {
    return <QuarterDetailSkeleton />
  }

  if (quarter === null) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <Target className="h-8 w-8 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Quarter Not Found</h2>
          <p className="text-muted-foreground max-w-sm">This planning period may have been deleted or doesn&apos;t exist.</p>
        </div>
        <Button onClick={() => router.push('/quarters')} className="rounded-xl gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Quarters
        </Button>
      </div>
    )
  }

  const handleDeleteQuarter = async () => {
    if (confirm('Are you sure you want to delete this quarter?')) {
      await deleteQuarter(quarter.id)
      router.push('/quarters')
    }
  }

  const handleMoveObjective = async (targetQuarterId: string) => {
    if (!moveObjectiveId) return
    await updateObjective(moveObjectiveId, { quarterId: targetQuarterId })
    setMoveObjectiveId(null)
    setMoveObjectiveTitle("")
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <Button variant="ghost" size="icon" asChild className="mt-1 h-9 w-9 rounded-xl shrink-0">
          <Link href="/quarters">
            <ChevronLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Q{quarter.quarter} {quarter.year}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {format(quarter.startDate, 'MMM d, yyyy')} – {format(quarter.endDate, 'MMM d, yyyy')}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <CreateObjectiveDialog quarterId={quarter.id} nextSortOrder={objectives.length} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleDeleteQuarter} className="text-destructive">
                    <Trash className="mr-2 h-4 w-4" /> Delete Quarter
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Objectives */}
      {objectives.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-8 sm:p-12 text-center border-dashed border-2 border-border/50 bg-card/50">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Target className="h-8 w-8 text-primary/60" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Objectives Yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
            Start planning your quarter by creating your first high-level objective.
          </p>
          <CreateObjectiveDialog quarterId={quarter.id} nextSortOrder={0} />
        </Card>
      ) : (
        <div className="grid gap-5">
          {objectives.map((objective, objIndex) => {
            const krs = keyResults?.filter(kr => kr.objectiveId === objective.id).sort((a,b) => a.sortOrder - b.sortOrder) || []
            
            let objProgress = 0
            if (krs.length > 0) {
              const krProgresses = krs.map(kr => {
                const tasks = actionItems?.filter(ai => ai.keyResultId === kr.id) || []
                if (tasks.length === 0) return 0
                const completed = tasks.filter(t => t.completed).length
                return (completed / tasks.length) * 100
              })
              objProgress = krProgresses.reduce((a, b) => a + b, 0) / krProgresses.length
            }

            return (
              <Card
                key={objective.id}
                className={cn(
                  "overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-md",
                  "animate-fade-in-up"
                )}
                style={{ opacity: 0, animationDelay: `${objIndex * 0.08}s` }}
              >
                {/* Objective Header */}
                <CardHeader className="bg-gradient-to-r from-muted/40 to-transparent border-b border-border/30 pb-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-lg font-bold tracking-tight sm:text-xl">{objective.title}</CardTitle>
                        <span className={cn("shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", getStatusColor(objective.status))}>
                          {getStatusLabel(objective.status)}
                        </span>
                      </div>
                      {objective.description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{objective.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-2xl font-black text-primary">{objProgress.toFixed(0)}%</div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-background/80">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setMoveObjectiveId(objective.id)
                              setMoveObjectiveTitle(objective.title)
                              setMoveDialogOpen(true)
                            }}
                          >
                            <ArrowRightLeft className="mr-2 h-4 w-4" /> Move to Quarter
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              if (confirm('Delete this objective and all its key results?')) {
                                deleteObjective(objective.id)
                              }
                            }}
                          >
                            <Trash className="mr-2 h-4 w-4" /> Delete Objective
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <Progress value={objProgress} className="h-2 mt-4" />
                </CardHeader>

                {/* Key Results */}
                <CardContent className="p-0">
                  <div className="flex flex-col gap-1 p-2">
                    {krs.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted mb-4">
                          <Target className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium mb-1">No Key Results</p>
                        <p className="text-sm text-muted-foreground mb-4">Add measurable outcomes to track progress.</p>
                        <CreateKeyResultDialog objectiveId={objective.id} nextSortOrder={0} />
                      </div>
                    ) : (
                      <>
                        {krs.map((kr) => {
                          const tasks = actionItems?.filter(ai => ai.keyResultId === kr.id).sort((a,b) => a.sortOrder - b.sortOrder) || []
                          const completedTasks = tasks.filter(t => t.completed).length
                          const krProgress = tasks.length === 0 ? 0 : (completedTasks / tasks.length) * 100
                          
                          return (
                            <div key={kr.id} className="rounded-xl border border-border/30 bg-background/80 p-4 sm:p-5 transition-all duration-200 hover:border-border/60 hover:bg-background">
                              {/* KR Header */}
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
                                <div className="space-y-2 flex-1 min-w-0">
                                  <h4 className="font-semibold leading-tight tracking-tight text-sm sm:text-base">{kr.title}</h4>
                                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/30">
                                      <span className="font-medium text-foreground text-[11px] uppercase tracking-wider">Tasks</span>
                                      <span className="font-mono font-bold text-foreground">{completedTasks}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-muted-foreground/50">/</span>
                                      <span className="font-mono font-bold text-foreground">{tasks.length}</span>
                                      <span className="font-medium text-muted-foreground">completed</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3 sm:w-48 lg:w-56">
                                  <div className="flex-1 space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                      <span className="font-bold text-primary">{krProgress.toFixed(0)}%</span>
                                    </div>
                                    <Progress value={krProgress} className="h-1.5" />
                                  </div>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-muted shrink-0">
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem 
                                        className="text-destructive"
                                        onClick={() => {
                                          if (confirm('Delete this key result?')) {
                                            deleteKeyResult(kr.id)
                                          }
                                        }}
                                      >
                                        <Trash className="mr-2 h-4 w-4" /> Delete Key Result
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </div>

                              {/* Action Items */}
                              <SortableTaskList
                                tasks={tasks}
                                keyResultId={kr.id}
                                sensors={sensors}
                                onToggle={(taskId, checked) => {
                                  updateActionItem(taskId, {
                                    completed: checked,
                                    completedAt: checked ? new Date() : undefined,
                                  })
                                }}
                                onDelete={deleteActionItem}
                                onReorder={async (reordered) => {
                                  const updates = reordered.map((t, i) => ({ id: t.id, sortOrder: i }))
                                  await updateActionItemOrders(updates)
                                }}
                              />
                            </div>
                          )
                        })}
                        <div className="p-3 mt-1 flex justify-center">
                          <CreateKeyResultDialog objectiveId={objective.id} nextSortOrder={krs.length} />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <MoveObjectiveDialog
        open={moveDialogOpen}
        onOpenChange={setMoveDialogOpen}
        objectiveTitle={moveObjectiveTitle}
        currentQuarterId={params.id}
        quarters={allQuarters || []}
        onMove={handleMoveObjective}
      />
    </div>
  )
}

function SortableTaskItem({
  task,
  onToggle,
  onDelete,
}: {
  task: ActionItem
  onToggle: (id: string, checked: boolean) => void
  onDelete: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center justify-between group py-1.5 px-2 -mx-2 rounded-lg hover:bg-muted/40 transition-colors",
        isDragging && "bg-muted/60 shadow-sm ring-1 ring-border/50 opacity-90"
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="touch-none p-0.5 -ml-1 rounded opacity-0 group-hover:opacity-60 hover:!opacity-100 focus-visible:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
          tabIndex={-1}
        >
          <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <Checkbox
          checked={task.completed}
          onCheckedChange={(checked) => onToggle(task.id, checked === true)}
          className="h-4 w-4 rounded-[5px] shrink-0"
        />
        <span className={cn(
          "text-sm transition-all truncate",
          task.completed ? "line-through text-muted-foreground" : "text-foreground/80"
        )}>
          {task.title}
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-md"
        onClick={() => onDelete(task.id)}
      >
        <Trash className="h-3 w-3 text-muted-foreground hover:text-destructive" />
      </Button>
    </div>
  )
}

function SortableTaskList({
  tasks,
  keyResultId,
  sensors,
  onToggle,
  onDelete,
  onReorder,
}: {
  tasks: ActionItem[]
  keyResultId: string
  sensors: ReturnType<typeof useSensors>
  onToggle: (id: string, checked: boolean) => void
  onDelete: (id: string) => void
  onReorder: (tasks: ActionItem[]) => Promise<void>
}) {
  const [localTasks, setLocalTasks] = useState<ActionItem[] | null>(null)
  const displayTasks = localTasks ?? tasks

  React.useEffect(() => {
    setLocalTasks(null)
  }, [tasks])

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = displayTasks.findIndex(t => t.id === active.id)
    const newIndex = displayTasks.findIndex(t => t.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(displayTasks, oldIndex, newIndex)
    setLocalTasks(reordered)
    await onReorder(reordered)
  }, [displayTasks, onReorder])

  return (
    <div className="mt-4 pl-3 sm:pl-4 ml-1 sm:ml-2 border-l-2 border-primary/15 space-y-1">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={displayTasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {displayTasks.map(task => (
            <SortableTaskItem
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
      </DndContext>
      <div className="pt-1">
        <CreateActionItemDialog keyResultId={keyResultId} nextSortOrder={displayTasks.length} />
      </div>
    </div>
  )
}

function QuarterDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
        <div className="flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-64" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-32 rounded-xl" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid gap-5">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="overflow-hidden border-border/40">
            <CardHeader className="border-b border-border/30 bg-muted/20">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-16 rounded-full" />
                </div>
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-2 w-full mt-4 rounded-full" />
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
