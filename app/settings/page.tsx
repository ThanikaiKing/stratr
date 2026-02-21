"use client"

import React, { useRef, useState } from "react"
import { useTheme } from "next-themes"
import { Download, Upload, Moon, Sun, Monitor } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useData } from "@/lib/data/provider"
import { Input } from "@/components/ui/input"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { exportData, importData } = useData()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importMessage, setImportMessage] = useState("")

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const data = await exportData()
      
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      
      const a = document.createElement("a")
      a.href = url
      a.download = `life-planner-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsImporting(true)
      setImportMessage("Reading file...")
      
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const contents = e.target?.result as string
          setImportMessage("Importing data...")
          await importData(contents)
          setImportMessage("Data imported successfully! The page will refresh.")
          
          setTimeout(() => {
            window.location.reload()
          }, 1500)
        } catch (error) {
          console.error("Failed to parse or import data:", error)
          setImportMessage("Failed to import data. Please ensure the file is a valid backup.")
        }
      }
      reader.readAsText(file)
    } catch (error) {
      console.error("Import failed:", error)
      setImportMessage("An unexpected error occurred during import.")
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your preferences and data
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize how the application looks on your device.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              defaultValue={theme}
              onValueChange={setTheme}
              className="grid gap-4 pt-2"
            >
              <div>
                <RadioGroupItem value="light" id="light" className="peer sr-only" />
                <Label
                  htmlFor="light"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Sun className="mb-3 h-6 w-6" />
                  Light
                </Label>
              </div>
              <div>
                <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                <Label
                  htmlFor="dark"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Moon className="mb-3 h-6 w-6" />
                  Dark
                </Label>
              </div>
              <div>
                <RadioGroupItem value="system" id="system" className="peer sr-only" />
                <Label
                  htmlFor="system"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  <Monitor className="mb-3 h-6 w-6" />
                  System
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>
                Download a JSON backup of all your quarters, objectives, and tasks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Since Life Planner stores data locally in your browser, it's highly recommended to export your data regularly as a backup.
              </p>
            </CardContent>
            <CardFooter>
              <Button onClick={handleExport} disabled={isExporting}>
                <Download className="mr-2 h-4 w-4" />
                {isExporting ? "Exporting..." : "Export Backup"}
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Import Data</CardTitle>
              <CardDescription>
                Restore your data from a previously exported JSON backup file.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Warning: Importing data will completely overwrite your current local database. Make sure you've exported your current data first if you want to keep it!
              </p>
              
              <Input 
                type="file" 
                accept=".json,application/json" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImport}
              />
              
              {importMessage && (
                <div className={`p-3 text-sm rounded-md mb-4 ${
                  importMessage.includes("success") 
                    ? "bg-green-500/15 text-green-700 dark:text-green-400" 
                    : importMessage.includes("error") || importMessage.includes("Failed")
                      ? "bg-red-500/15 text-red-700 dark:text-red-400"
                      : "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                }`}>
                  {importMessage}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                variant="destructive" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
              >
                <Upload className="mr-2 h-4 w-4" />
                {isImporting ? "Importing..." : "Import Backup"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
