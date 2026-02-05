"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { X, Plus, BookOpen, Clock, Calendar, Sparkles, Star, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import geCourses from "@/data/ge-courses.json"

interface GECourse {
  id: number
  code: string
  title: string
  category: string
  professor: string
  rating: number
  description: string
  units: number
  days: string
  time: string
}

export function GEFinder() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [savedGEs, setSavedGEs] = useState<GECourse[]>([])
  const [showSuccess, setShowSuccess] = useState(false)

  const currentGE = geCourses[currentIndex] as GECourse
  const remainingCourses = geCourses.length - currentIndex

  const handleSkip = () => {
    if (currentIndex < geCourses.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handleAddToList = () => {
    setSavedGEs([...savedGEs, currentGE])
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 2000)
    
    if (currentIndex < geCourses.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handleRemove = (id: number) => {
    setSavedGEs(savedGEs.filter(ge => ge.id !== id))
  }

  if (currentIndex >= geCourses.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-4">
        <Sparkles className="w-16 h-16 text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">You've explored all GEs!</h2>
        <p className="text-gray-600 mb-4">
          You saved {savedGEs.length} courses to your list
        </p>
        <Button
          onClick={() => {
            setCurrentIndex(0)
            setSavedGEs([])
          }}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2"
        >
          Start Over
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main GE Card */}
      <div className="lg:col-span-2 flex flex-col items-center">
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600">
            {remainingCourses} courses to explore ✨
          </p>
        </div>

        {/* Card */}
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border-2 border-blue-200 p-8 relative">
          {showSuccess && (
            <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium animate-bounce">
              Added! ✓
            </div>
          )}

          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {currentGE.category}
            </span>
          </div>

          {/* Course Info */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {currentGE.code}
            </h2>
            <p className="text-xl text-gray-700">{currentGE.title}</p>
          </div>

          {/* Professor & Rating */}
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200">
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-gray-700">{currentGE.professor}</span>
            <div className="flex items-center gap-1 ml-auto">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-4 h-4",
                    i < Math.floor(currentGE.rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  )}
                />
              ))}
              <span className="ml-1 text-gray-700 font-medium">
                {currentGE.rating}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed mb-6">
            {currentGE.description}
          </p>

          {/* Course Details */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <BookOpen className="w-4 h-4" />
              <span>{currentGE.units} units</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{currentGE.days}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{currentGE.time}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <Button
            onClick={handleSkip}
            variant="outline"
            className="px-8 py-6 text-lg border-2 hover:bg-gray-50"
          >
            <X className="w-5 h-5 mr-2" />
            Skip
          </Button>
          <Button
            onClick={handleAddToList}
            className="px-8 py-6 text-lg bg-blue-500 hover:bg-blue-600 text-white"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add to My List
          </Button>
        </div>
      </div>

      {/* Saved GEs Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-md p-6 sticky top-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">My GE Shortlist</h3>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              {savedGEs.length}
            </span>
          </div>

          {savedGEs.length === 0 ? (
            <div className="text-center py-8">
              <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">
                Start swiping to build your list
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {savedGEs.map((ge) => (
                <div
                  key={ge.id}
                  className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500 relative group"
                >
                  <button
                    onClick={() => handleRemove(ge.id)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4 text-gray-400 hover:text-red-500" />
                  </button>
                  <p className="font-bold text-gray-900 text-sm">{ge.code}</p>
                  <p className="text-xs text-gray-600 mt-1">{ge.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{ge.days} • {ge.units} units</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}