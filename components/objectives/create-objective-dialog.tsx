"use client"

import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Textarea } from "@/components/ui/textarea"
import { useData } from "@/lib/data/provider"
import { objectiveSchema } from "@/lib/data/schema"

export function CreateObjectiveDialog({ quarterId, nextSortOrder }: { quarterId: string, nextSortOrder: number }) {
  const [open, setOpen] = useState(false)
  const { createObjective } = useData()

  const form = useForm<z.infer<typeof objectiveSchema>>({
    resolver: zodResolver(objectiveSchema),
    defaultValues: {
      quarterId,
      title: "",
      description: "",
      status: "on_track",
      sortOrder: nextSortOrder,
    },
  })

  async function onSubmit(values: z.infer<typeof objectiveSchema>) {
    try {
      await createObjective(values)
      setOpen(false)
      form.reset({
        quarterId,
        title: "",
        description: "",
        status: "on_track",
        sortOrder: nextSortOrder + 1,
      })
      toast.success("Objective created")
    } catch (error) {
      console.error("Failed to create objective:", error)
      toast.error("Failed to create objective")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="rounded-xl gap-2">
          <Plus className="h-4 w-4" />
          Add Objective
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>Add Objective</DialogTitle>
          <DialogDescription>
            Create a new high-level goal for this quarter.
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
                    <Input placeholder="e.g. Launch new mobile app" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="More details about this objective..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="rounded-xl">Create Objective</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
