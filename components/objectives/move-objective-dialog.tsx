"use client"

import React, { useState } from "react"
import { ArrowRightLeft } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Quarter } from "@/lib/data/types"

interface MoveObjectiveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  objectiveTitle: string
  currentQuarterId: string
  quarters: Quarter[]
  onMove: (targetQuarterId: string) => Promise<void>
}

export function MoveObjectiveDialog({
  open,
  onOpenChange,
  objectiveTitle,
  currentQuarterId,
  quarters,
  onMove,
}: MoveObjectiveDialogProps) {
  const [targetQuarterId, setTargetQuarterId] = useState<string>("")
  const [isMoving, setIsMoving] = useState(false)

  const availableQuarters = quarters.filter(q => q.id !== currentQuarterId)

  const handleMove = async () => {
    if (!targetQuarterId) return
    setIsMoving(true)
    try {
      await onMove(targetQuarterId)
      onOpenChange(false)
      setTargetQuarterId("")
      toast.success("Objective moved")
    } catch {
      toast.error("Failed to move objective")
    } finally {
      setIsMoving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => {
      onOpenChange(v)
      if (!v) setTargetQuarterId("")
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
            Move Objective
          </DialogTitle>
          <DialogDescription>
            Move <span className="font-medium text-foreground">{objectiveTitle}</span> to a different quarter.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <label className="text-sm font-medium">Target Quarter</label>
          {availableQuarters.length === 0 ? (
            <p className="text-sm text-muted-foreground">No other quarters available. Create another quarter first.</p>
          ) : (
            <Select value={targetQuarterId} onValueChange={setTargetQuarterId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a quarter" />
              </SelectTrigger>
              <SelectContent>
                {availableQuarters.map(q => (
                  <SelectItem key={q.id} value={q.id}>
                    Q{q.quarter} {q.year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isMoving}>
            Cancel
          </Button>
          <Button
            onClick={handleMove}
            disabled={!targetQuarterId || isMoving}
          >
            {isMoving ? "Moving..." : "Move Objective"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
