"use client"

import { useState } from "react"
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
import { useData } from "@/lib/data/provider"
import { keyResultSchema } from "@/lib/data/schema"

export function CreateKeyResultDialog({ objectiveId, nextSortOrder }: { objectiveId: string, nextSortOrder: number }) {
  const [open, setOpen] = useState(false)
  const { createKeyResult } = useData()

  const form = useForm<z.infer<typeof keyResultSchema>>({
    resolver: zodResolver(keyResultSchema),
    defaultValues: {
      objectiveId,
      title: "",
      targetValue: 100,
      currentValue: 0,
      unit: "%",
      status: "on_track",
      sortOrder: nextSortOrder,
    },
  })

  async function onSubmit(values: z.infer<typeof keyResultSchema>) {
    try {
      await createKeyResult(values)
      setOpen(false)
      form.reset({
        ...form.getValues(),
        title: "",
        sortOrder: nextSortOrder + 1,
      })
      toast.success("Key result created")
    } catch (error) {
      console.error("Failed to create key result:", error)
      toast.error("Failed to create key result")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-xl gap-2 border-border/50">
          <Plus className="h-4 w-4" />
          Add Key Result
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>Add Key Result</DialogTitle>
          <DialogDescription>
            Create a measurable outcome for your objective.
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
            <DialogFooter>
              <Button type="submit" className="rounded-xl">Create Key Result</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
