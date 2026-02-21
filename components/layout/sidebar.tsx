"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, CalendarDays, Settings, Target } from "lucide-react"

import { cn } from "@/lib/utils"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Quarters", href: "/quarters", icon: CalendarDays },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-16 items-center px-6">
        <Link href="/" className="flex items-center gap-3 font-bold transition-transform hover:scale-105">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-md">
            <Target className="h-5 w-5" />
          </div>
          <span className="text-lg tracking-tight">Life Planner</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid items-start px-4 text-sm font-medium gap-1.5">
          <div className="mb-2 px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Menu
          </div>
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all",
                pathname === item.href
                  ? "bg-primary/10 text-primary font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-4 w-4", pathname === item.href ? "text-primary" : "text-muted-foreground")} />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="p-4 mt-auto">
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-transparent p-4 shadow-sm border border-primary/10">
          <h4 className="text-sm font-semibold mb-1">Focus Mode</h4>
          <p className="text-xs text-muted-foreground mb-3">Stay on track with your quarterly goals.</p>
          <div className="w-full h-1.5 bg-primary/20 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-primary rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
