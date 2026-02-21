"use client"

import React, { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Pencil } from "lucide-react"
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useData } from "@/lib/data/provider"
import { quarterSchema } from "@/lib/data/schema"
import type { Quarter } from "@/lib/data/types"

interface EditQuarterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quarter: Quarter
}

export function EditQuarterDialog({ open, onOpenChange, quarter }: EditQuarterDialogProps) {
  const { updateQuarter } = useData()

  const form = useForm<z.infer<typeof quarterSchema>>({
    resolver: zodResolver(quarterSchema),
    defaultValues: {
      year: quarter.year,
      quarter: quarter.quarter,
      startDate: quarter.startDate,
      endDate: quarter.endDate,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        year: quarter.year,
        quarter: quarter.quarter,
        startDate: quarter.startDate,
        endDate: quarter.endDate,
      })
    }
  }, [open, quarter, form])

  const watchYear = form.watch("year")
  const watchQuarter = form.watch("quarter")

  useEffect(() => {
    if (watchYear && watchQuarter) {
      const startMonth = (watchQuarter - 1) * 3
      form.setValue("startDate", new Date(watchYear, startMonth, 1))
      form.setValue("endDate", new Date(watchYear, startMonth + 3, 0))
    }
  }, [watchYear, watchQuarter, form])

  async function onSubmit(values: z.infer<typeof quarterSchema>) {
    try {
      await updateQuarter(quarter.id, values)
      onOpenChange(false)
      toast.success("Quarter updated")
    } catch (error) {
      console.error("Failed to update quarter:", error)
      toast.error("Failed to update quarter")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle>Edit Quarter</DialogTitle>
          <DialogDescription>
            Update the quarter details.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quarter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quarter</FormLabel>
                    <Select
                      onValueChange={(val) => field.onChange(parseInt(val) as 1|2|3|4)}
                      value={field.value.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select quarter" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">Q1</SelectItem>
                        <SelectItem value="2">Q2</SelectItem>
                        <SelectItem value="3">Q3</SelectItem>
                        <SelectItem value="4">Q4</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        value={field.value.toISOString().split('T')[0]}
                        onChange={(e) => field.onChange(new Date(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        value={field.value.toISOString().split('T')[0]}
                        onChange={(e) => field.onChange(new Date(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="rounded-xl">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
