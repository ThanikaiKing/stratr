"use client"

import { useState } from "react"
import { Menu, Target, Sparkles, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"
import { LayoutDashboard, CalendarDays, Settings } from "lucide-react"
import { useAuth } from "@/lib/auth/provider"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Quarters", href: "/quarters", icon: CalendarDays },
  { name: "Settings", href: "/settings", icon: Settings },
]

function getPageTitle(pathname: string) {
  if (pathname === "/") return "Dashboard"
  if (pathname === "/quarters") return "Quarters"
  if (pathname.startsWith("/quarters/")) return "Quarter Details"
  if (pathname === "/settings") return "Settings"
  return ""
}

export function Header() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()
  const pageTitle = getPageTitle(pathname)
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/40 bg-background/70 backdrop-blur-xl px-4 sm:px-6">
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden h-9 w-9 rounded-xl hover:bg-accent"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col w-[280px] p-0 border-r-0 bg-sidebar">
          <div className="flex h-16 items-center gap-3 px-6">
            <Link href="/" className="flex items-center gap-3 font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25">
                <Target className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">Life Planner</span>
            </Link>
          </div>
          <nav className="grid gap-1 px-3 py-4 text-sm font-medium">
            {navigation.map((item) => {
              const isActive = item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                  )}
                  <item.icon className={cn(
                    "h-5 w-5",
                    isActive ? "text-primary" : ""
                  )} />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto p-4 space-y-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 border border-primary/10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold">Stay Focused</h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">Keep momentum on your quarterly goals.</p>
            </div>
            {user && (
              <div className="flex items-center gap-2 rounded-xl border border-border/40 p-3">
                <p className="flex-1 text-xs text-muted-foreground truncate">{user.email}</p>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 rounded-lg" onClick={signOut}>
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
      
      <div className="flex-1 min-w-0">
        <h2 className="text-sm font-medium text-muted-foreground truncate md:hidden">{pageTitle}</h2>
      </div>
      
      <div className="flex items-center gap-1">
        <ThemeToggle />
      </div>
    </header>
  )
}
