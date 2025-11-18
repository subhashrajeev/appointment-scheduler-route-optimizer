import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { optimizeRoute } from '@/lib/routing/optimizer';
import { requireAuth } from '@/lib/utils/auth';

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    await requireAuth();

    const body = await request.json();
    const { staffId, date } = body;

    if (!staffId || !date) {
      return NextResponse.json(
        { error: 'Staff ID and date are required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Fetch confirmed appointments for the staff and date
    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('assigned_staff_id', staffId)
      .eq('preferred_date', date)
      .eq('status', 'confirmed')
      .order('preferred_time_window');

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch appointments' },
        { status: 500 }
      );
    }

    if (!appointments || appointments.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No appointments found for optimization',
        data: null,
      });
    }

    // Optimize route
    const optimizedRoute = await optimizeRoute(appointments);

    // Save route to database
    const { data: savedRoute, error: saveError } = await supabase
      .from('routes')
      .upsert({
        staff_id: staffId,
        date,
        stops: optimizedRoute.stops,
        total_distance: optimizedRoute.total_distance,
        total_time: optimizedRoute.total_time,
        optimized: true,
        optimization_method: optimizedRoute.optimization_method,
      })
      .select()
      .single();

    if (saveError) {
      console.error('Error saving route:', saveError);
      return NextResponse.json(
        { error: 'Failed to save route' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...optimizedRoute,
        id: savedRoute.id,
      },
    });
  } catch (error) {
    console.error('Route optimization error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;
    const staffId = searchParams.get('staff_id');
    const date = searchParams.get('date');

    if (!staffId || !date) {
      return NextResponse.json(
        { error: 'Staff ID and date are required' },
        { status: 400 }
      );
    }

    const { data: route, error } = await supabase
      .from('routes')
      .select('*')
      .eq('staff_id', staffId)
      .eq('date', date)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch route' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: route,
    });
  } catch (error) {
    console.error('Get route error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
