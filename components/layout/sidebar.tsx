"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, CalendarDays, Settings, Target, Sparkles, LogOut } from "lucide-react"

import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth/provider"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Quarters", href: "/quarters", icon: CalendarDays },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-16 items-center gap-3 px-6">
        <Link href="/" className="group flex items-center gap-3 font-bold transition-all">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 transition-transform duration-200 group-hover:scale-110">
            <Target className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Life Planner</span>
        </Link>
      </div>

      <div className="flex-1 overflow-auto px-3 py-6">
        <nav className="grid items-start text-sm font-medium gap-1">
          <div className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-muted-foreground/70 uppercase">
            Navigation
          </div>
          {navigation.map((item) => {
            const isActive = item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                )}
                <item.icon className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )} />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 mt-auto space-y-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 border border-primary/10">
          <div className="absolute -right-3 -top-3 h-16 w-16 rounded-full bg-primary/10 blur-xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold">Stay Focused</h4>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">Keep momentum on your quarterly goals.</p>
            <div className="w-full h-1.5 bg-primary/15 rounded-full overflow-hidden">
              <div className="w-2/3 h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all duration-1000" />
            </div>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-2 rounded-xl border border-border/40 p-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 rounded-lg" onClick={signOut}>
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
