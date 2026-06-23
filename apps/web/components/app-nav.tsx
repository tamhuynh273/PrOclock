"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dumbbell, BarChart3, Target, LogOut } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { signOut } from "@/lib/actions"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Dumbbell },
  { href: "/goals/new", label: "New Goal", icon: Target },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
]

export function AppNav() {
  const pathname = usePathname()

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Dumbbell className="size-5" />
            PrOclock
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                  pathname === href || pathname.startsWith(href + "/")
                    ? "bg-muted font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <form action={signOut}>
          <Button variant="ghost" size="sm" type="submit">
            <LogOut className="size-4" />
            Sign out
          </Button>
        </form>
      </div>
    </header>
  )
}
