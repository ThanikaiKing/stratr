"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { CalendarDays, ChevronRight, MoreVertical, Trash } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { db } from "@/lib/data/dexie/db"
import { useData } from "@/lib/data/provider"
import { CreateQuarterDialog } from "@/components/quarters/create-quarter-dialog"
import { format } from "date-fns"

export default function QuartersPage() {
  const { deleteQuarter } = useData()
  
  // Get all quarters
  const quarters = useLiveQuery(() => db.quarters.orderBy('year').reverse().sortBy('quarter'))
  
  // We need objectives to show counts, but Dexie doesn't do joins easily.
  // So we fetch all objectives and filter them in memory for the UI.
  const allObjectives = useLiveQuery(() => db.objectives.toArray())

  if (quarters === undefined) {
    return <QuartersSkeleton />
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quarters</h1>
          <p className="text-muted-foreground">
            Manage your quarterly plans and OKRs
          </p>
        </div>
        <CreateQuarterDialog />
      </div>

      {quarters.length === 0 ? (
        <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-center">
          <CalendarDays className="h-12 w-12 text-muted-foreground/50" />
          <h2 className="text-2xl font-bold tracking-tight">No Quarters Found</h2>
          <p className="text-muted-foreground max-w-[500px]">
            You haven't set up any quarterly plans yet. 
            Create your first quarter to start tracking your objectives.
          </p>
          <CreateQuarterDialog />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quarters.map((quarter) => {
            const quarterObjectives = allObjectives?.filter(o => o.quarterId === quarter.id) || []
            
            return (
              <Card key={quarter.id} className="flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-2xl">Q{quarter.quarter} {quarter.year}</CardTitle>
                    <CardDescription>
                      {format(quarter.startDate, 'MMM d')} - {format(quarter.endDate, 'MMM d, yyyy')}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this quarter and all its objectives, key results, and tasks?')) {
                            deleteQuarter(quarter.id)
                          }
                        }}
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Quarter
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{quarterObjectives.length}</span> Objectives planned
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="secondary" className="w-full">
                    <Link href={`/quarters/${quarter.id}`}>
                      View Details <ChevronRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}

function QuartersSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="flex flex-col h-[200px]">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <Skeleton className="h-8 w-24 mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-8 w-8 rounded-md" />
            </CardHeader>
            <CardContent className="flex-1">
              <Skeleton className="h-4 w-24" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  )
}
