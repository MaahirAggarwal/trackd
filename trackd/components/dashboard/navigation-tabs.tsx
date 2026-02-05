"use client"

import { cn } from "@/lib/utils"
import { BookOpen, GraduationCap } from "lucide-react"

interface NavigationTabsProps {
  activeTab: "my-week" | "find-ges"
  onTabChange: (tab: "my-week" | "find-ges") => void
}

export function NavigationTabs({ activeTab, onTabChange }: NavigationTabsProps) {
  return (
    <nav className="w-full flex justify-center py-6">
      <div className="bg-white/60 backdrop-blur-md rounded-full p-1.5 shadow-lg shadow-blue-500/10 border border-white/50">
        <div className="flex gap-1">
          <button
            onClick={() => onTabChange("my-week")}
            className={cn(
              "relative px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2",
              activeTab === "my-week"
                ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
            )}
          >
            <BookOpen className="w-4 h-4" />
            My Week
          </button>
          <button
            onClick={() => onTabChange("find-ges")}
            className={cn(
              "relative px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2",
              activeTab === "find-ges"
                ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
            )}
          >
            <GraduationCap className="w-4 h-4" />
            Find GEs
          </button>
        </div>
      </div>
    </nav>
  )
}
