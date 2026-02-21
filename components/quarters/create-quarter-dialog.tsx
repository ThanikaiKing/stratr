"use client"

import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useData } from "@/lib/data/provider"
import { quarterSchema } from "@/lib/data/schema"
import { getCurrentQuarterInfo } from "@/lib/utils"

export function CreateQuarterDialog() {
  const [open, setOpen] = useState(false)
  const { createQuarter } = useData()
  const router = useRouter()
  
  const currentInfo = getCurrentQuarterInfo()

  const form = useForm<z.infer<typeof quarterSchema>>({
    resolver: zodResolver(quarterSchema),
    defaultValues: {
      year: currentInfo.year,
      quarter: currentInfo.quarter,
      startDate: currentInfo.startDate,
      endDate: currentInfo.endDate,
    },
  })

  // Auto-calculate dates when year or quarter changes
  const watchYear = form.watch("year")
  const watchQuarter = form.watch("quarter")

  React.useEffect(() => {
    if (watchYear && watchQuarter) {
      const startMonth = (watchQuarter - 1) * 3
      form.setValue("startDate", new Date(watchYear, startMonth, 1))
      form.setValue("endDate", new Date(watchYear, startMonth + 3, 0))
    }
  }, [watchYear, watchQuarter, form])

  async function onSubmit(values: z.infer<typeof quarterSchema>) {
    try {
      const newQuarter = await createQuarter(values)
      setOpen(false)
      form.reset()
      toast.success("Quarter created")
      router.push(`/quarters/${newQuarter.id}`)
    } catch (error) {
      console.error("Failed to create quarter:", error)
      toast.error("Failed to create quarter")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl gap-2 shadow-sm">Plan New Quarter</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle>Plan New Quarter</DialogTitle>
          <DialogDescription>
            Create a new quarterly plan to set your objectives and key results.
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
                      defaultValue={field.value.toString()}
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
              <Button type="submit" className="rounded-xl">Create Quarter</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
