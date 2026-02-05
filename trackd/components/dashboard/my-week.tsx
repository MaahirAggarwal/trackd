"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Clock, CheckCircle2, Circle, Flame } from "lucide-react"

interface Assignment {
  id: number
  course: string
  title: string
  dueDate: string
  status: string
  priority: string
  hoursNeeded: number
}

function getTimeUntilDue(dueDate: string) {
  const now = new Date()
  const due = new Date(dueDate)
  const diffMs = due.getTime() - now.getTime()
  const diffMinutes = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffHours / 24)

  if (diffMinutes < 60) {
    return `${diffMinutes}min from now`
  } else if (diffHours < 24) {
    return `${diffHours}h from now`
  } else if (diffDays === 1) {
    return '1 day'
  } else if (diffDays < 7) {
    return `${diffDays} days`
  } else {
    return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'urgent':
      return 'border-l-red-400'
    case 'soon':
      return 'border-l-yellow-400'
    default:
      return 'border-l-green-400'
  }
}

export function MyWeek() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/assignments')
      .then(res => res.json())
      .then(data => {
        if (data.assignments) {
          setAssignments(data.assignments)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to fetch assignments:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <p className="mt-4 text-gray-600">Loading assignments...</p>
      </div>
    )
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">No assignments yet!</h3>
        <p className="text-gray-600">Sync Canvas to see your assignments here</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          This Week's Assignments
        </h2>
        <p className="text-gray-600">Here's what's coming up</p>
      </div>

      <div className="space-y-4">
        {assignments.map((assignment) => (
          <div
            key={assignment.id}
            className={cn(
              "bg-white rounded-xl p-6 shadow-md border-l-4 transition-all hover:shadow-lg hover:scale-[1.02]",
              getPriorityColor(assignment.priority)
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                    {assignment.course}
                  </span>
                  {assignment.priority === 'urgent' && (
                    <Flame className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {assignment.title}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{getTimeUntilDue(assignment.dueDate)}</span>
                  </div>
                  <div>
                    {assignment.hoursNeeded}h needed
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium",
                    assignment.status === "In Progress"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-600"
                  )}
                >
                  {assignment.status}
                </span>
                {assignment.status === "In Progress" ? (
                  <CheckCircle2 className="w-5 h-5 text-blue-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
