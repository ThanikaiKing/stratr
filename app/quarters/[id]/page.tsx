"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, MoreVertical, Trash } from "lucide-react"
import Link from "next/link"
import React from "react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { db } from "@/lib/data/dexie/db"
import { useData } from "@/lib/data/provider"
import { getStatusColor, getStatusLabel, cn } from "@/lib/utils"

import { CreateObjectiveDialog } from "@/components/objectives/create-objective-dialog"
import { CreateKeyResultDialog } from "@/components/key-results/create-kr-dialog"
import { CreateActionItemDialog } from "@/components/action-items/create-task-dialog"

export default function QuarterDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { deleteQuarter, deleteObjective, deleteKeyResult, updateKeyResult, deleteActionItem, updateActionItem } = useData()
  
  const quarter = useLiveQuery(() => db.quarters.get(params.id))
  const objectives = useLiveQuery(() => db.objectives.where('quarterId').equals(params.id).sortBy('sortOrder'))
  
  // Need to fetch KRs and Tasks for this quarter's objectives
  const keyResults = useLiveQuery(() => {
    if (!objectives || objectives.length === 0) return []
    const objIds = objectives.map(o => o.id)
    return db.keyResults.where('objectiveId').anyOf(objIds).toArray()
  }, [objectives])

  const actionItems = useLiveQuery(() => {
    if (!keyResults || keyResults.length === 0) return []
    const krIds = keyResults.map(kr => kr.id)
    return db.actionItems.where('keyResultId').anyOf(krIds).toArray()
  }, [keyResults])

  if (quarter === undefined || objectives === undefined) {
    return <QuarterDetailSkeleton />
  }

  if (quarter === null) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4 text-center">
        <h2 className="text-2xl font-bold">Quarter Not Found</h2>
        <p className="text-muted-foreground">This planning period may have been deleted or doesn't exist.</p>
        <Button onClick={() => router.push('/quarters')}>Back to Quarters</Button>
      </div>
    )
  }

  const handleDeleteQuarter = async () => {
    if (confirm('Are you sure you want to delete this quarter?')) {
      await deleteQuarter(quarter.id)
      router.push('/quarters')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/quarters">
            <ChevronLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Q{quarter.quarter} {quarter.year}</h1>
              <p className="text-muted-foreground">
                {format(quarter.startDate, 'MMM d, yyyy')} - {format(quarter.endDate, 'MMM d, yyyy')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <CreateObjectiveDialog quarterId={quarter.id} nextSortOrder={objectives.length} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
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

      {objectives.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <h3 className="text-xl font-bold mb-2">No Objectives Yet</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Start planning your quarter by creating your first high-level objective.
          </p>
          <CreateObjectiveDialog quarterId={quarter.id} nextSortOrder={0} />
        </Card>
      ) : (
        <div className="grid gap-6">
          {objectives.map((objective) => {
            const krs = keyResults?.filter(kr => kr.objectiveId === objective.id).sort((a,b) => a.sortOrder - b.sortOrder) || []
            
            // Calc progress
            let objProgress = 0
            if (krs.length > 0) {
              const krProgresses = krs.map(kr => {
                const p = kr.targetValue === 0 ? 0 : (kr.currentValue / kr.targetValue) * 100
                return Math.min(Math.max(p, 0), 100)
              })
              objProgress = krProgresses.reduce((a, b) => a + b, 0) / krProgresses.length
            }

            return (
              <Card key={objective.id} className="overflow-hidden">
                <CardHeader className="bg-muted/30 border-b pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-xl">{objective.title}</CardTitle>
                        <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold", getStatusColor(objective.status))}>
                          {getStatusLabel(objective.status)}
                        </span>
                      </div>
                      {objective.description && (
                        <p className="text-sm text-muted-foreground">{objective.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right mr-4">
                        <div className="text-2xl font-bold">{objProgress.toFixed(0)}%</div>
                        <div className="text-xs text-muted-foreground">Objective Progress</div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="-mr-2">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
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
                <CardContent className="p-0">
                  <div className="divide-y">
                    {krs.length === 0 ? (
                      <div className="p-6 text-center">
                        <p className="text-sm text-muted-foreground mb-4">No key results defined for this objective.</p>
                        <CreateKeyResultDialog objectiveId={objective.id} nextSortOrder={0} />
                      </div>
                    ) : (
                      <>
                        {krs.map((kr) => {
                          const tasks = actionItems?.filter(ai => ai.keyResultId === kr.id).sort((a,b) => a.sortOrder - b.sortOrder) || []
                          const krProgress = kr.targetValue === 0 ? 0 : Math.min(Math.max((kr.currentValue / kr.targetValue) * 100, 0), 100)
                          
                          return (
                            <div key={kr.id} className="p-4 sm:p-6 transition-colors hover:bg-muted/10">
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-4">
                                <div className="space-y-1 flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold leading-none tracking-tight text-base">{kr.title}</h4>
                                  </div>
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-foreground">Current:</span>
                                      <input 
                                        type="number" 
                                        className="w-16 px-1 py-0.5 border rounded text-right bg-background"
                                        value={kr.currentValue}
                                        onChange={(e) => {
                                          const val = parseFloat(e.target.value)
                                          if (!isNaN(val)) updateKeyResult(kr.id, { currentValue: val })
                                        }}
                                      />
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span>/</span>
                                      <span className="font-medium text-foreground">{kr.targetValue}</span>
                                      <span>{kr.unit}</span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-4 sm:w-64">
                                  <div className="flex-1 space-y-1.5">
                                    <div className="flex items-center justify-between text-sm">
                                      <span className="font-medium">{krProgress.toFixed(0)}%</span>
                                    </div>
                                    <Progress value={krProgress} className="h-1.5" />
                                  </div>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8">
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

                              {/* Action Items Section */}
                              <div className="mt-4 pl-4 border-l-2 space-y-3">
                                {tasks.map(task => (
                                  <div key={task.id} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                      <Checkbox 
                                        checked={task.completed} 
                                        onCheckedChange={(checked) => {
                                          updateActionItem(task.id, { 
                                            completed: checked === true,
                                            completedAt: checked === true ? new Date() : undefined
                                          })
                                        }}
                                      />
                                      <span className={cn("text-sm", task.completed && "line-through text-muted-foreground")}>
                                        {task.title}
                                      </span>
                                    </div>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                      onClick={() => deleteActionItem(task.id)}
                                    >
                                      <Trash className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                                    </Button>
                                  </div>
                                ))}
                                <CreateActionItemDialog keyResultId={kr.id} nextSortOrder={tasks.length} />
                              </div>
                            </div>
                          )
                        })}
                        <div className="p-4 bg-muted/20 border-t">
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
    </div>
  )
}

function QuarterDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-10" />
        <div className="flex-1">
          <div className="flex justify-between">
            <div>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
      
      <div className="grid gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="border-b">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-64" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-2 w-full mt-4" />
            </CardHeader>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-full mb-4" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
