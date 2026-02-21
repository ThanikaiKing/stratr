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
import { useData } from "@/lib/data/provider"
import type { KeyResult } from "@/lib/data/types"

const editKeyResultSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  targetValue: z.number(),
  currentValue: z.number(),
  unit: z.string().min(1, "Unit is required"),
})

interface EditKeyResultDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  keyResult: KeyResult
}

export function EditKeyResultDialog({ open, onOpenChange, keyResult }: EditKeyResultDialogProps) {
  const { updateKeyResult } = useData()

  const form = useForm<z.infer<typeof editKeyResultSchema>>({
    resolver: zodResolver(editKeyResultSchema),
    defaultValues: {
      title: keyResult.title,
      targetValue: keyResult.targetValue,
      currentValue: keyResult.currentValue,
      unit: keyResult.unit,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        title: keyResult.title,
        targetValue: keyResult.targetValue,
        currentValue: keyResult.currentValue,
        unit: keyResult.unit,
      })
    }
  }, [open, keyResult, form])

  async function onSubmit(values: z.infer<typeof editKeyResultSchema>) {
    try {
      await updateKeyResult(keyResult.id, values)
      onOpenChange(false)
      toast.success("Key result updated")
    } catch (error) {
      console.error("Failed to update key result:", error)
      toast.error("Failed to update key result")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>Edit Key Result</DialogTitle>
          <DialogDescription>
            Update the key result details and progress.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Achieve 10,000 active users" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="currentValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <FormControl>
                      <Input placeholder="%" {...field} />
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
