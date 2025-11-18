import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { bookingFormSchema } from '@/lib/validators/booking';
import { geocodeAddress } from '@/lib/utils';
import { z } from 'zod';

// Rate limiting (simple in-memory store)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, limit = 10): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + 60000 }); // 1 minute
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const rateLimit = parseInt(process.env.RATE_LIMIT_BOOKING || '10');

    if (!checkRateLimit(ip, rateLimit)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = bookingFormSchema.parse(body);

    // Anti-spam honeypot check
    if (validatedData.honeypot) {
      console.warn('Spam detected via honeypot');
      return NextResponse.json(
        { success: true, message: 'Booking request received' },
        { status: 200 }
      );
    }

    // Geocode address
    let coordinates = null;
    try {
      coordinates = await geocodeAddress(
        `${validatedData.address_text}, ${validatedData.area}, India`
      );
    } catch (error) {
      console.warn('Geocoding failed:', error);
    }

    // Create appointment
    const supabase = await createClient();

    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert({
        client_name: validatedData.client_name,
        phone: validatedData.phone,
        email: validatedData.email,
        address_text: validatedData.address_text,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
        area: validatedData.area,
        preferred_date: validatedData.preferred_date,
        preferred_time_window: validatedData.preferred_time_window,
        project_type: validatedData.project_type,
        notes: validatedData.notes,
        status: 'requested',
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to create appointment' },
        { status: 500 }
      );
    }

    // TODO: Send confirmation email/SMS (implement in background job)

    return NextResponse.json({
      success: true,
      message: 'Appointment request received successfully',
      data: appointment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Appointment creation error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const staffId = searchParams.get('staff_id');
    const area = searchParams.get('area');
    const dateFrom = searchParams.get('date_from');
    const dateTo = searchParams.get('date_to');
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // Build query
    let query = supabase.from('appointments').select('*, staff:assigned_staff_id(name, email, phone)', { count: 'exact' });

    // Role-based filtering
    if (profile?.role === 'staff') {
      query = query.eq('assigned_staff_id', user.id);
    }

    // Apply filters
    if (status) query = query.eq('status', status);
    if (staffId) query = query.eq('assigned_staff_id', staffId);
    if (area) query = query.eq('area', area);
    if (dateFrom) query = query.gte('preferred_date', dateFrom);
    if (dateTo) query = query.lte('preferred_date', dateTo);

    // Pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    query = query.range(from, to).order('preferred_date', { ascending: true });

    const { data: appointments, error, count } = await query;

    if (error) {
      console.error('Query error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch appointments' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: appointments,
      pagination: {
        page,
        pageSize,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
