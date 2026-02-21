"use client"

import React, { useRef, useState } from "react"
import { useTheme } from "next-themes"
import { Download, Upload, Moon, Sun, Monitor, Shield, Palette, Database, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useData } from "@/lib/data/provider"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { DexieDataService } from "@/lib/data/dexie/service"

const themes = [
  { value: "light", label: "Light", icon: Sun, description: "Clean and bright" },
  { value: "dark", label: "Dark", icon: Moon, description: "Easy on the eyes" },
  { value: "system", label: "System", icon: Monitor, description: "Match your OS" },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { exportData, importData } = useData()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [isMigrating, setIsMigrating] = useState(false)
  const [migrateConfirmOpen, setMigrateConfirmOpen] = useState(false)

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
      toast.success("Data exported successfully")
    } catch (error) {
      console.error("Export failed:", error)
      toast.error("Failed to export data")
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsImporting(true)
      
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const contents = e.target?.result as string
          await importData(contents)
          toast.success("Data imported successfully! Refreshing...")
          setTimeout(() => { window.location.reload() }, 1500)
        } catch (error) {
          console.error("Failed to parse or import data:", error)
          toast.error("Failed to import data. Ensure the file is a valid backup.")
        } finally {
          setIsImporting(false)
        }
      }
      reader.readAsText(file)
    } catch (error) {
      console.error("Import failed:", error)
      toast.error("An unexpected error occurred during import")
      setIsImporting(false)
    }
  }

  const handleMigrateFromLocal = async () => {
    try {
      setIsMigrating(true)

      const dexieService = new DexieDataService()
      const localJson = await dexieService.exportData()
      const localData = JSON.parse(localJson)

      const totalItems = (localData.quarters?.length || 0) + (localData.objectives?.length || 0) + (localData.keyResults?.length || 0) + (localData.milestones?.length || 0) + (localData.actionItems?.length || 0)

      if (totalItems === 0) {
        toast.info("No local data found to migrate")
        return
      }

      await importData(localJson)
      toast.success(`Successfully migrated ${totalItems} items to the cloud!`)
    } catch (error) {
      console.error("Migration failed:", error)
      toast.error("Migration failed. Check the console for details.")
    } finally {
      setIsMigrating(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your preferences and data
        </p>
      </div>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
        {/* Appearance Card */}
        <Card className="border-border/40 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <Palette className="h-4 w-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Appearance</CardTitle>
                <CardDescription className="text-xs">
                  Choose your preferred theme.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup className="grid gap-3">
              {themes.map((t) => {
                const Icon = t.icon
                const isSelected = theme === t.value
                return (
                  <div key={t.value}>
                    <RadioGroupItem 
                      value={t.value} 
                      id={t.value} 
                      name="theme"
                      checked={isSelected}
                      onChange={() => setTheme(t.value)}
                      className="peer sr-only" 
                    />
                    <Label
                      htmlFor={t.value}
                      className={cn(
                        "flex items-center gap-4 rounded-xl border-2 p-4 cursor-pointer transition-all duration-200",
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border/50 bg-background hover:bg-accent hover:border-border"
                      )}
                    >
                      <div className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                        isSelected ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                      )}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{t.label}</div>
                        <div className="text-xs text-muted-foreground">{t.description}</div>
                      </div>
                    </Label>
                  </div>
                )
              })}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Data Management Cards */}
        <div className="space-y-5 sm:space-y-6">
          {/* Migrate from Local Card */}
          <Card className="border-border/40 bg-card/80 backdrop-blur-sm border-primary/20">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Database className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Migrate Local Data</CardTitle>
                  <CardDescription className="text-xs">
                    One-time transfer from browser storage to cloud.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If you previously used this app with local storage, migrate your data to the cloud so it syncs across all your devices.
              </p>
            </CardContent>
            <CardFooter>
              <Button onClick={() => setMigrateConfirmOpen(true)} disabled={isMigrating} className="rounded-xl gap-2 w-full sm:w-auto">
                {isMigrating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                {isMigrating ? "Migrating..." : "Migrate to Cloud"}
              </Button>
            </CardFooter>
          </Card>

          {/* Export Card */}
          <Card className="border-border/40 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10">
                  <Download className="h-4 w-4 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Export Data</CardTitle>
                  <CardDescription className="text-xs">
                    Download a backup of all your data.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your data is stored securely in the cloud and syncs across devices. Export regularly to keep an offline backup.
              </p>
            </CardContent>
            <CardFooter>
              <Button onClick={handleExport} disabled={isExporting} className="rounded-xl gap-2 w-full sm:w-auto">
                <Download className="h-4 w-4" />
                {isExporting ? "Exporting..." : "Export Backup"}
              </Button>
            </CardFooter>
          </Card>

          {/* Import Card */}
          <Card className="border-border/40 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10">
                  <Shield className="h-4 w-4 text-amber-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Import Data</CardTitle>
                  <CardDescription className="text-xs">
                    Restore from a backup file.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl bg-destructive/5 border border-destructive/10 p-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Warning:</strong> Importing will overwrite your current cloud data. Make sure to export first if you want to keep it.
                </p>
              </div>
              
              <Input 
                type="file" 
                accept=".json,application/json" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImport}
              />
            </CardContent>
            <CardFooter>
              <Button 
                variant="destructive" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
                className="rounded-xl gap-2 w-full sm:w-auto"
              >
                <Upload className="h-4 w-4" />
                {isImporting ? "Importing..." : "Import Backup"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={migrateConfirmOpen}
        onOpenChange={setMigrateConfirmOpen}
        title="Migrate Local Data"
        description="This will read your local browser data (IndexedDB) and upload it to the cloud. Existing cloud data will be replaced. Continue?"
        confirmLabel="Migrate"
        variant="default"
        onConfirm={handleMigrateFromLocal}
      />
    </div>
  )
}
