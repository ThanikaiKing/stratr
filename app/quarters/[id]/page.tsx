"use client"

import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, MoreVertical, Trash, Target, ArrowLeft, ArrowRightLeft, GripVertical, CalendarDays, Pencil } from "lucide-react"
import Link from "next/link"
import React, { useState, useCallback } from "react"
import { format } from "date-fns"
import { toast } from "sonner"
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useDataQuery } from "@/lib/data/use-data-query"
import { useData } from "@/lib/data/provider"
import { getStatusColor, getStatusLabel, getNextStatus, calculateKrProgress, calculateObjectiveProgress, cn } from "@/lib/utils"
import type { ActionItem, Objective, KeyResult, Quarter, Status } from "@/lib/data/types"

import { CreateObjectiveDialog } from "@/components/objectives/create-objective-dialog"
import { EditObjectiveDialog } from "@/components/objectives/edit-objective-dialog"
import { MoveObjectiveDialog } from "@/components/objectives/move-objective-dialog"
import { CreateKeyResultDialog } from "@/components/key-results/create-kr-dialog"
import { EditKeyResultDialog } from "@/components/key-results/edit-kr-dialog"
import { CreateActionItemDialog } from "@/components/action-items/create-task-dialog"
import { EditTaskDialog } from "@/components/action-items/edit-task-dialog"
import { EditQuarterDialog } from "@/components/quarters/edit-quarter-dialog"

export default function QuarterDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const dataService = useData()
  const {
    deleteQuarter, deleteObjective, deleteKeyResult, deleteActionItem,
    updateActionItem, updateObjective, updateActionItemOrders,
    updateObjectiveOrders, updateKeyResultOrders,
  } = dataService
  
  const [editQuarterOpen, setEditQuarterOpen] = useState(false)
  const [editObjective, setEditObjective] = useState<Objective | null>(null)
  const [editKeyResult, setEditKeyResult] = useState<KeyResult | null>(null)
  const [editTask, setEditTask] = useState<ActionItem | null>(null)
  const [moveDialogOpen, setMoveDialogOpen] = useState(false)
  const [moveObjectiveId, setMoveObjectiveId] = useState<string | null>(null)
  const [moveObjectiveTitle, setMoveObjectiveTitle] = useState("")

  const [confirmState, setConfirmState] = useState<{
    open: boolean; title: string; description: string; confirmLabel: string;
    onConfirm: () => Promise<void>;
  }>({ open: false, title: "", description: "", confirmLabel: "", onConfirm: async () => {} })

  const allQuarters = useDataQuery({
    queryFn: () => dataService.getQuarters(),
    tables: ['quarters'],
  })

  const quarter = useDataQuery({
    queryFn: async () => {
      const q = await dataService.getQuarter(params.id)
      return q ?? null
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
      if (!objectives || objectives.length === 0) return []
      const results = await Promise.all(objectives.map(o => dataService.getKeyResults(o.id)))
      return results.flat()
    },
    tables: ['key_results'],
    deps: [objectives?.map(o => o.id).join(',')],
    enabled: !!objectives && objectives.length > 0,
  })

  const actionItems = useDataQuery({
    queryFn: async () => {
      if (!keyResults || keyResults.length === 0) return []
      const results = await Promise.all(keyResults.map(kr => dataService.getActionItems(kr.id)))
      return results.flat()
    },
    tables: ['action_items'],
    deps: [keyResults?.map(kr => kr.id).join(',')],
    enabled: !!keyResults && keyResults.length > 0,
  })

  const showConfirm = useCallback((opts: {
    title: string; description: string; confirmLabel: string;
    onConfirm: () => Promise<void>;
  }) => {
    setConfirmState({ ...opts, open: true })
  }, [])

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

  const handleDeleteQuarter = () => {
    showConfirm({
      title: "Delete Quarter",
      description: "This will permanently delete this quarter and all its objectives, key results, and tasks. This action cannot be undone.",
      confirmLabel: "Delete Quarter",
      onConfirm: async () => {
        try {
          await deleteQuarter(quarter.id)
          toast.success("Quarter deleted")
          router.push('/quarters')
        } catch {
          toast.error("Failed to delete quarter")
        }
      },
    })
  }

  const handleDeleteObjective = (objective: Objective) => {
    showConfirm({
      title: "Delete Objective",
      description: `Delete "${objective.title}" and all its key results and tasks?`,
      confirmLabel: "Delete",
      onConfirm: async () => {
        try {
          await deleteObjective(objective.id)
          toast.success("Objective deleted")
        } catch {
          toast.error("Failed to delete objective")
        }
      },
    })
  }

  const handleDeleteKeyResult = (kr: KeyResult) => {
    showConfirm({
      title: "Delete Key Result",
      description: `Delete "${kr.title}" and all its tasks?`,
      confirmLabel: "Delete",
      onConfirm: async () => {
        try {
          await deleteKeyResult(kr.id)
          toast.success("Key result deleted")
        } catch {
          toast.error("Failed to delete key result")
        }
      },
    })
  }

  const handleMoveObjective = async (targetQuarterId: string) => {
    if (!moveObjectiveId) return
    await updateObjective(moveObjectiveId, { quarterId: targetQuarterId })
    setMoveObjectiveId(null)
    setMoveObjectiveTitle("")
  }

  const handleStatusToggle = async (objective: Objective) => {
    const next = getNextStatus(objective.status)
    try {
      await updateObjective(objective.id, { status: next })
      toast.success(`Status changed to ${getStatusLabel(next)}`)
    } catch {
      toast.error("Failed to update status")
    }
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
                  <DropdownMenuItem onClick={() => setEditQuarterOpen(true)}>
                    <Pencil className="mr-2 h-4 w-4" /> Edit Quarter
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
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
        <SortableObjectiveList
          objectives={objectives}
          keyResults={keyResults || []}
          actionItems={actionItems || []}
          sensors={sensors}
          quarter={quarter}
          allQuarters={allQuarters || []}
          onDeleteObjective={handleDeleteObjective}
          onDeleteKeyResult={handleDeleteKeyResult}
          onDeleteActionItem={async (id) => {
            try {
              await deleteActionItem(id)
              toast.success("Task deleted")
            } catch { toast.error("Failed to delete task") }
          }}
          onToggleActionItem={(taskId, checked) => {
            updateActionItem(taskId, {
              completed: checked,
              completedAt: checked ? new Date() : undefined,
            })
          }}
          onReorderActionItems={async (reordered) => {
            const updates = reordered.map((t, i) => ({ id: t.id, sortOrder: i }))
            await updateActionItemOrders(updates)
          }}
          onReorderObjectives={async (reordered) => {
            const updates = reordered.map((o, i) => ({ id: o.id, sortOrder: i }))
            await updateObjectiveOrders(updates)
          }}
          onReorderKeyResults={async (reordered) => {
            const updates = reordered.map((kr, i) => ({ id: kr.id, sortOrder: i }))
            await updateKeyResultOrders(updates)
          }}
          onStatusToggle={handleStatusToggle}
          onMoveObjective={(obj) => {
            setMoveObjectiveId(obj.id)
            setMoveObjectiveTitle(obj.title)
            setMoveDialogOpen(true)
          }}
          onEditObjective={setEditObjective}
          onEditKeyResult={setEditKeyResult}
          onEditTask={setEditTask}
        />
      )}

      <EditQuarterDialog
        open={editQuarterOpen}
        onOpenChange={setEditQuarterOpen}
        quarter={quarter}
      />

      {editObjective && (
        <EditObjectiveDialog
          open={!!editObjective}
          onOpenChange={(open) => { if (!open) setEditObjective(null) }}
          objective={editObjective}
        />
      )}

      {editKeyResult && (
        <EditKeyResultDialog
          open={!!editKeyResult}
          onOpenChange={(open) => { if (!open) setEditKeyResult(null) }}
          keyResult={editKeyResult}
        />
      )}

      {editTask && (
        <EditTaskDialog
          open={!!editTask}
          onOpenChange={(open) => { if (!open) setEditTask(null) }}
          task={editTask}
        />
      )}

      <MoveObjectiveDialog
        open={moveDialogOpen}
        onOpenChange={setMoveDialogOpen}
        objectiveTitle={moveObjectiveTitle}
        currentQuarterId={params.id}
        quarters={allQuarters || []}
        onMove={handleMoveObjective}
      />

      <ConfirmDialog
        open={confirmState.open}
        onOpenChange={(open) => setConfirmState(s => ({ ...s, open }))}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant="destructive"
        onConfirm={confirmState.onConfirm}
      />
    </div>
  )
}

// --- Sortable Objective List (DnD for objectives) ---

function SortableObjectiveList({
  objectives, keyResults, actionItems, sensors, quarter, allQuarters,
  onDeleteObjective, onDeleteKeyResult, onDeleteActionItem,
  onToggleActionItem, onReorderActionItems, onReorderObjectives,
  onReorderKeyResults, onStatusToggle, onMoveObjective,
  onEditObjective, onEditKeyResult, onEditTask,
}: {
  objectives: Objective[]
  keyResults: KeyResult[]
  actionItems: ActionItem[]
  sensors: ReturnType<typeof useSensors>
  quarter: Quarter
  allQuarters: Quarter[]
  onDeleteObjective: (obj: Objective) => void
  onDeleteKeyResult: (kr: KeyResult) => void
  onDeleteActionItem: (id: string) => Promise<void>
  onToggleActionItem: (id: string, checked: boolean) => void
  onReorderActionItems: (tasks: ActionItem[]) => Promise<void>
  onReorderObjectives: (objs: Objective[]) => Promise<void>
  onReorderKeyResults: (krs: KeyResult[]) => Promise<void>
  onStatusToggle: (obj: Objective) => void
  onMoveObjective: (obj: Objective) => void
  onEditObjective: (obj: Objective) => void
  onEditKeyResult: (kr: KeyResult) => void
  onEditTask: (task: ActionItem) => void
}) {
  const [localObjectives, setLocalObjectives] = useState<Objective[] | null>(null)
  const displayObjectives = localObjectives ?? objectives

  React.useEffect(() => { setLocalObjectives(null) }, [objectives])

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = displayObjectives.findIndex(o => o.id === active.id)
    const newIndex = displayObjectives.findIndex(o => o.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    const reordered = arrayMove(displayObjectives, oldIndex, newIndex)
    setLocalObjectives(reordered)
    await onReorderObjectives(reordered)
  }, [displayObjectives, onReorderObjectives])

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={displayObjectives.map(o => o.id)} strategy={verticalListSortingStrategy}>
        <div className="grid gap-5">
          {displayObjectives.map((objective, objIndex) => (
            <SortableObjectiveCard
              key={objective.id}
              objective={objective}
              objIndex={objIndex}
              keyResults={keyResults.filter(kr => kr.objectiveId === objective.id).sort((a, b) => a.sortOrder - b.sortOrder)}
              actionItems={actionItems}
              sensors={sensors}
              quarter={quarter}
              onDeleteObjective={onDeleteObjective}
              onDeleteKeyResult={onDeleteKeyResult}
              onDeleteActionItem={onDeleteActionItem}
              onToggleActionItem={onToggleActionItem}
              onReorderActionItems={onReorderActionItems}
              onReorderKeyResults={onReorderKeyResults}
              onStatusToggle={onStatusToggle}
              onMoveObjective={onMoveObjective}
              onEditObjective={onEditObjective}
              onEditKeyResult={onEditKeyResult}
              onEditTask={onEditTask}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

// --- Sortable Objective Card ---

function SortableObjectiveCard({
  objective, objIndex, keyResults, actionItems, sensors, quarter,
  onDeleteObjective, onDeleteKeyResult, onDeleteActionItem,
  onToggleActionItem, onReorderActionItems, onReorderKeyResults,
  onStatusToggle, onMoveObjective, onEditObjective, onEditKeyResult, onEditTask,
}: {
  objective: Objective
  objIndex: number
  keyResults: KeyResult[]
  actionItems: ActionItem[]
  sensors: ReturnType<typeof useSensors>
  quarter: Quarter
  onDeleteObjective: (obj: Objective) => void
  onDeleteKeyResult: (kr: KeyResult) => void
  onDeleteActionItem: (id: string) => Promise<void>
  onToggleActionItem: (id: string, checked: boolean) => void
  onReorderActionItems: (tasks: ActionItem[]) => Promise<void>
  onReorderKeyResults: (krs: KeyResult[]) => Promise<void>
  onStatusToggle: (obj: Objective) => void
  onMoveObjective: (obj: Objective) => void
  onEditObjective: (obj: Objective) => void
  onEditKeyResult: (kr: KeyResult) => void
  onEditTask: (task: ActionItem) => void
}) {
  const {
    attributes, listeners, setNodeRef, setActivatorNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: objective.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  const objProgress = calculateObjectiveProgress(keyResults, actionItems)

  return (
    <Card
      ref={setNodeRef}
      className={cn(
        "overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-md",
        "animate-fade-in-up",
        isDragging && "shadow-lg ring-1 ring-primary/20 opacity-95"
      )}
      style={isDragging ? style : { ...style, opacity: 0, animationDelay: `${objIndex * 0.08}s` }}
    >
      <CardHeader className="bg-gradient-to-r from-muted/40 to-transparent border-b border-border/30 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2 flex-1 min-w-0">
            <button
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              className="touch-none p-1 mt-0.5 rounded opacity-40 hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
              tabIndex={-1}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-lg font-bold tracking-tight sm:text-xl">{objective.title}</CardTitle>
                <button
                  onClick={() => onStatusToggle(objective)}
                  className={cn(
                    "shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all hover:scale-105 hover:ring-2 hover:ring-offset-1 hover:ring-current/20",
                    getStatusColor(objective.status)
                  )}
                  title={`Click to change status (currently: ${getStatusLabel(objective.status)})`}
                >
                  {getStatusLabel(objective.status)}
                </button>
              </div>
              {objective.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">{objective.description}</p>
              )}
            </div>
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
                <DropdownMenuItem onClick={() => onEditObjective(objective)}>
                  <Pencil className="mr-2 h-4 w-4" /> Edit Objective
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onMoveObjective(objective)}>
                  <ArrowRightLeft className="mr-2 h-4 w-4" /> Move to Quarter
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => onDeleteObjective(objective)}
                >
                  <Trash className="mr-2 h-4 w-4" /> Delete Objective
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <Progress value={objProgress} className="h-2 mt-4" />
      </CardHeader>

      <CardContent className="p-0">
        <SortableKeyResultList
          keyResults={keyResults}
          actionItems={actionItems}
          objectiveId={objective.id}
          sensors={sensors}
          onDeleteKeyResult={onDeleteKeyResult}
          onDeleteActionItem={onDeleteActionItem}
          onToggleActionItem={onToggleActionItem}
          onReorderActionItems={onReorderActionItems}
          onReorderKeyResults={onReorderKeyResults}
          onEditKeyResult={onEditKeyResult}
          onEditTask={onEditTask}
        />
      </CardContent>
    </Card>
  )
}

// --- Sortable Key Result List (DnD for KRs) ---

function SortableKeyResultList({
  keyResults, actionItems, objectiveId, sensors,
  onDeleteKeyResult, onDeleteActionItem, onToggleActionItem,
  onReorderActionItems, onReorderKeyResults, onEditKeyResult, onEditTask,
}: {
  keyResults: KeyResult[]
  actionItems: ActionItem[]
  objectiveId: string
  sensors: ReturnType<typeof useSensors>
  onDeleteKeyResult: (kr: KeyResult) => void
  onDeleteActionItem: (id: string) => Promise<void>
  onToggleActionItem: (id: string, checked: boolean) => void
  onReorderActionItems: (tasks: ActionItem[]) => Promise<void>
  onReorderKeyResults: (krs: KeyResult[]) => Promise<void>
  onEditKeyResult: (kr: KeyResult) => void
  onEditTask: (task: ActionItem) => void
}) {
  const [localKrs, setLocalKrs] = useState<KeyResult[] | null>(null)
  const displayKrs = localKrs ?? keyResults

  React.useEffect(() => { setLocalKrs(null) }, [keyResults])

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = displayKrs.findIndex(kr => kr.id === active.id)
    const newIndex = displayKrs.findIndex(kr => kr.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    const reordered = arrayMove(displayKrs, oldIndex, newIndex)
    setLocalKrs(reordered)
    await onReorderKeyResults(reordered)
  }, [displayKrs, onReorderKeyResults])

  if (keyResults.length === 0) {
    return (
      <div className="flex flex-col gap-1 p-2">
        <div className="p-8 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted mb-4">
            <Target className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium mb-1">No Key Results</p>
          <p className="text-sm text-muted-foreground mb-4">Add measurable outcomes to track progress.</p>
          <CreateKeyResultDialog objectiveId={objectiveId} nextSortOrder={0} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1 p-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={displayKrs.map(kr => kr.id)} strategy={verticalListSortingStrategy}>
          {displayKrs.map((kr) => (
            <SortableKeyResultCard
              key={kr.id}
              kr={kr}
              actionItems={actionItems}
              sensors={sensors}
              onDeleteKeyResult={onDeleteKeyResult}
              onDeleteActionItem={onDeleteActionItem}
              onToggleActionItem={onToggleActionItem}
              onReorderActionItems={onReorderActionItems}
              onEditKeyResult={onEditKeyResult}
              onEditTask={onEditTask}
            />
          ))}
        </SortableContext>
      </DndContext>
      <div className="p-3 mt-1 flex justify-center">
        <CreateKeyResultDialog objectiveId={objectiveId} nextSortOrder={keyResults.length} />
      </div>
    </div>
  )
}

// --- Sortable Key Result Card ---

function SortableKeyResultCard({
  kr, actionItems, sensors,
  onDeleteKeyResult, onDeleteActionItem, onToggleActionItem, onReorderActionItems,
  onEditKeyResult, onEditTask,
}: {
  kr: KeyResult
  actionItems: ActionItem[]
  sensors: ReturnType<typeof useSensors>
  onDeleteKeyResult: (kr: KeyResult) => void
  onDeleteActionItem: (id: string) => Promise<void>
  onToggleActionItem: (id: string, checked: boolean) => void
  onReorderActionItems: (tasks: ActionItem[]) => Promise<void>
  onEditKeyResult: (kr: KeyResult) => void
  onEditTask: (task: ActionItem) => void
}) {
  const {
    attributes, listeners, setNodeRef, setActivatorNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: kr.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  const tasks = (actionItems || []).filter(ai => ai.keyResultId === kr.id).sort((a, b) => a.sortOrder - b.sortOrder)
  const completedTasks = tasks.filter(t => t.completed).length
  const krProgress = calculateKrProgress(actionItems, kr.id)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border border-border/30 bg-background/80 p-4 sm:p-5 transition-all duration-200 hover:border-border/60 hover:bg-background",
        isDragging && "shadow-lg ring-1 ring-primary/20 opacity-95"
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            className="touch-none p-0.5 mt-0.5 rounded opacity-40 hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-grab active:cursor-grabbing shrink-0"
            tabIndex={-1}
          >
            <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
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
              <DropdownMenuItem onClick={() => onEditKeyResult(kr)}>
                <Pencil className="mr-2 h-4 w-4" /> Edit Key Result
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDeleteKeyResult(kr)}
              >
                <Trash className="mr-2 h-4 w-4" /> Delete Key Result
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <SortableTaskList
        tasks={tasks}
        keyResultId={kr.id}
        sensors={sensors}
        onToggle={onToggleActionItem}
        onDelete={onDeleteActionItem}
        onReorder={onReorderActionItems}
        onEdit={onEditTask}
      />
    </div>
  )
}

// --- Sortable Task Item ---

function SortableTaskItem({
  task, onToggle, onDelete, onEdit,
}: {
  task: ActionItem
  onToggle: (id: string, checked: boolean) => void
  onDelete: (id: string) => Promise<void>
  onEdit: (task: ActionItem) => void
}) {
  const {
    attributes, listeners, setNodeRef, setActivatorNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  const isOverdue = task.dueDate && !task.completed && task.dueDate < new Date()

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center justify-between group py-1.5 px-2 -mx-2 rounded-lg hover:bg-muted/40 transition-colors",
        isDragging && "bg-muted/60 shadow-sm ring-1 ring-border/50 opacity-90"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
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
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="min-w-0 flex-1 text-left cursor-pointer hover:underline decoration-muted-foreground/30 underline-offset-2"
        >
          <span className={cn(
            "text-sm transition-all truncate block",
            task.completed ? "line-through text-muted-foreground" : "text-foreground/80"
          )}>
            {task.title}
          </span>
          {task.dueDate && (
            <span className={cn(
              "text-[11px] flex items-center gap-1",
              isOverdue ? "text-red-500 font-medium" : "text-muted-foreground"
            )}>
              <CalendarDays className="h-3 w-3" />
              {format(task.dueDate, 'MMM d')}
              {isOverdue && " (overdue)"}
            </span>
          )}
        </button>
      </div>
      <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 rounded-md"
          onClick={() => onEdit(task)}
        >
          <Pencil className="h-3 w-3 text-muted-foreground hover:text-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 rounded-md"
          onClick={() => onDelete(task.id)}
        >
          <Trash className="h-3 w-3 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>
    </div>
  )
}

// --- Sortable Task List ---

function SortableTaskList({
  tasks, keyResultId, sensors, onToggle, onDelete, onReorder, onEdit,
}: {
  tasks: ActionItem[]
  keyResultId: string
  sensors: ReturnType<typeof useSensors>
  onToggle: (id: string, checked: boolean) => void
  onDelete: (id: string) => Promise<void>
  onReorder: (tasks: ActionItem[]) => Promise<void>
  onEdit: (task: ActionItem) => void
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
              onEdit={onEdit}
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

// --- Skeleton ---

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
