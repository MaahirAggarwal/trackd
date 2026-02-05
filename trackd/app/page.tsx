"use client"

import { useState } from "react"
import { Header } from "@/components/dashboard/header"
import { NavigationTabs } from "@/components/dashboard/navigation-tabs"
import { MyWeek } from "@/components/dashboard/my-week"
import { GEFinder } from "@/components/dashboard/ge-finder"

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"my-week" | "find-ges">("my-week")
  
  // Sample health score - in a real app this would be calculated
  const healthScore = 72
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-blue-50/30 to-white relative">
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%233b82f6' fillOpacity='0.03'%3E%3Cpath d='M0 0h40v40H0V0zm1 1v38h38V1H1z'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      
      <div className="relative z-10">
        <Header healthScore={healthScore} />
        <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        <main className="px-6 py-4 pb-12">
          {activeTab === "my-week" ? (
            <MyWeek />
          ) : (
            <GEFinder />
          )}
        </main>
      </div>
    </div>
  )
}
