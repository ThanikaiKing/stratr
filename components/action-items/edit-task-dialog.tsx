"use client"

import React, { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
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
import { DatePicker } from "@/components/ui/date-picker"
import { useData } from "@/lib/data/provider"
import type { ActionItem } from "@/lib/data/types"

const editTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  dueDate: z.date().optional(),
})

interface EditTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: ActionItem
}

export function EditTaskDialog({ open, onOpenChange, task }: EditTaskDialogProps) {
  const { updateActionItem } = useData()

  const form = useForm<z.infer<typeof editTaskSchema>>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: task.title,
      dueDate: task.dueDate,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        title: task.title,
        dueDate: task.dueDate,
      })
    }
  }, [open, task, form])

  async function onSubmit(values: z.infer<typeof editTaskSchema>) {
    try {
      await updateActionItem(task.id, values)
      onOpenChange(false)
      toast.success("Task updated")
    } catch (error) {
      console.error("Failed to update task:", error)
      toast.error("Failed to update task")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Description</FormLabel>
                  <FormControl>
                    <Input placeholder="What needs to be done?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date (Optional)</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="No due date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="rounded-xl">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
