"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"

interface Assignment {
  id: number
  dueDate: string
  status: string
}

function calculateHealthScore(assignments: Assignment[]) {
  const now = new Date()
  let score = 100

  assignments.forEach((assignment) => {
    const dueDate = new Date(assignment.dueDate)
    const hoursUntilDue = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60)
    
    if (hoursUntilDue < 24 && assignment.status === "Not Started") {
      score -= 20
    } else if (hoursUntilDue < 48 && assignment.status === "Not Started") {
      score -= 10
    } else if (hoursUntilDue < 72 && assignment.status === "Not Started") {
      score -= 5
    }
  })

  return Math.max(0, Math.min(100, score))
}

function getScoreColor(score: number) {
  if (score >= 71) return 'from-green-400 to-emerald-500'
  if (score >= 41) return 'from-yellow-400 to-orange-500'
  return 'from-red-400 to-rose-500'
}

function getScoreMessage(score: number) {
  if (score >= 71) return "You're on track! 🎯"
  if (score >= 41) return "Stay focused 💪"
  return "Need to catch up ⚠️"
}

export function Header() {
  const [score, setScore] = useState(55)
  const [isConnected, setIsConnected] = useState(false)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const searchParams = useSearchParams()

  useEffect(() => {
    // Fetch assignments from API
    fetch('/api/assignments')
      .then(res => res.json())
      .then(data => {
        if (data.assignments) {
          setAssignments(data.assignments)
          setScore(calculateHealthScore(data.assignments))
        }
      })
      .catch(err => console.error('Failed to fetch assignments:', err))
    
    // Check if just connected
    if (searchParams.get('connected') === 'true') {
      setIsConnected(true)
    }
    
    // Check for errors
    const error = searchParams.get('error')
    if (error) {
      alert(`Canvas connection failed: ${error}`)
    }
  }, [searchParams])

  return (
    <header className="bg-gradient-to-r from-blue-500 to-blue-600 text-white py-8 px-6 rounded-b-3xl shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/Trackd Logo Draft.jpg" alt="Trackd Logo" className="w-10 h-10" />
          <div>
            <h1 className="text-3xl font-bold">Trackd</h1>
            <p className="text-blue-100 text-sm mt-1">Your Academic Command Center</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Connect Canvas Button */}
          {!isConnected ? (
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert('Please install the Trackd Chrome Extension to sync Canvas assignments!');
              }}
              className="px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Connect Canvas
            </a>
          ) : (
            <div className="px-6 py-3 bg-green-500 text-white rounded-lg font-semibold flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Canvas Connected
            </div>
          )}
          
          {/* Health Score */}
          <div className="relative">
            <div className={`bg-gradient-to-br ${getScoreColor(score)} rounded-2xl p-6 shadow-xl`}>
              <div className="text-center">
                <div className="text-5xl font-bold mb-1">
                  {score}
                  <span className="text-2xl opacity-80">/100</span>
                </div>
                <div className="text-sm font-medium opacity-90">
                  {getScoreMessage(score)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Success Message */}
      {isConnected && (
        <div className="max-w-7xl mx-auto mt-4 bg-green-500 text-white px-4 py-3 rounded-lg text-center font-medium">
          ✅ Canvas connected successfully! Your assignments will sync automatically.
        </div>
      )}
    </header>
  )
}
