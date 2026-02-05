import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const now = new Date().toISOString()
    
    const { data, error } = await supabase
      .from('user_assignments')
      .select('*')
      .gte('due_date', now)  // Only future assignments
      .order('due_date', { ascending: true })

    if (error) throw error

    const assignments = data.map((item: any) => ({
      id: item.id,
      course: item.course,
      title: item.title,
      dueDate: item.due_date,
      status: item.status || 'Not Started',
      priority: item.priority || 'later',
      hoursNeeded: item.hours_needed || 2
    }))

    return NextResponse.json({ assignments })
  } catch (error) {
    console.error('Error fetching assignments:', error)
    return NextResponse.json({ assignments: [], error: 'Failed to fetch' }, { status: 500 })
  }
}