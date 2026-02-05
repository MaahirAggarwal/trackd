import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { assignments } = body

    if (!assignments || !Array.isArray(assignments)) {
      return NextResponse.json({ success: false, error: 'Invalid data' }, { status: 400 })
    }

    // Insert or update assignments
// Insert assignments (skip duplicates)
    const results = []
    for (const assignment of assignments) {
      // Check if already exists
      const { data: existing } = await supabase
        .from('user_assignments')
        .select('id')
        .eq('title', assignment.title)
        .eq('course', assignment.courseName)
        .single()

      if (existing) {
        console.log('Assignment already exists, skipping:', assignment.title)
        continue
      }

      // Insert new assignment
      const { data, error } = await supabase
        .from('user_assignments')
        .insert({
          course: assignment.courseName,
          title: assignment.title,
          due_date: assignment.dueDate,
          canvas_url: assignment.url,
          status: 'Not Started',
          priority: 'later',
          hours_needed: 2,
          created_at: new Date().toISOString(),
          synced_at: new Date().toISOString()
        })
        .select()

      if (error) {
        console.error('Insert error:', error)
      } else {
        results.push(data)
      }
    }
    return NextResponse.json({
      success: true,
      message: `Synced ${assignments.length} assignments`,
      count: assignments.length
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json({ success: false, error: 'Sync failed' }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
