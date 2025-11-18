-- IVR INTERIORS Appointment Scheduler Database Schema
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'staff');
CREATE TYPE appointment_status AS ENUM ('requested', 'confirmed', 'rescheduled', 'completed', 'cancelled');
CREATE TYPE project_type AS ENUM ('site_measurement', 'consultation', 'follow_up');
CREATE TYPE time_window AS ENUM ('09:00-12:00', '12:00-15:00', '15:00-18:00', '18:00-21:00');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'staff',
  phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff profiles table
CREATE TABLE public.staff_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
  google_calendar_connected BOOLEAN DEFAULT FALSE,
  google_calendar_id VARCHAR(255),
  google_refresh_token TEXT,
  vehicle_info TEXT,
  max_appointments_per_day INTEGER DEFAULT 8,
  working_hours_start TIME DEFAULT '09:00',
  working_hours_end TIME DEFAULT '18:00',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Appointments table
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address_text TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  area VARCHAR(255) NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time_window time_window NOT NULL,
  status appointment_status DEFAULT 'requested',
  assigned_staff_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  project_type project_type NOT NULL,
  notes TEXT,
  internal_notes TEXT,
  duration_minutes INTEGER DEFAULT 60,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Indexes
  CONSTRAINT valid_coordinates CHECK (
    (latitude IS NULL AND longitude IS NULL) OR
    (latitude IS NOT NULL AND longitude IS NOT NULL AND
     latitude >= -90 AND latitude <= 90 AND
     longitude >= -180 AND longitude <= 180)
  )
);

-- Appointment logs table
CREATE TABLE public.appointment_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  message TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Routes table
CREATE TABLE public.routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  stops JSONB NOT NULL DEFAULT '[]',
  total_distance DECIMAL(10, 2),
  total_time INTEGER,
  optimized BOOLEAN DEFAULT FALSE,
  optimization_method VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Unique constraint: one route per staff per day
  UNIQUE(staff_id, date)
);

-- Field visit photos table (for mobile staff app)
CREATE TABLE public.field_visit_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  caption TEXT,
  uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Availability slots (for checking available time slots)
CREATE TABLE public.availability_slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_window time_window NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  max_bookings INTEGER DEFAULT 1,
  current_bookings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  UNIQUE(staff_id, date, time_window)
);

-- Create indexes for better query performance
CREATE INDEX idx_appointments_status ON public.appointments(status);
CREATE INDEX idx_appointments_assigned_staff ON public.appointments(assigned_staff_id);
CREATE INDEX idx_appointments_preferred_date ON public.appointments(preferred_date);
CREATE INDEX idx_appointments_area ON public.appointments(area);
CREATE INDEX idx_appointments_created_at ON public.appointments(created_at);
CREATE INDEX idx_appointment_logs_appointment ON public.appointment_logs(appointment_id);
CREATE INDEX idx_appointment_logs_created_at ON public.appointment_logs(created_at);
CREATE INDEX idx_routes_staff_date ON public.routes(staff_id, date);
CREATE INDEX idx_availability_date ON public.availability_slots(date);
CREATE INDEX idx_availability_staff ON public.availability_slots(staff_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staff_profiles_updated_at BEFORE UPDATE ON public.staff_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_routes_updated_at BEFORE UPDATE ON public.routes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_availability_slots_updated_at BEFORE UPDATE ON public.availability_slots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_visit_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update users" ON public.users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Staff profiles policies
CREATE POLICY "Staff can view their own profile" ON public.staff_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all staff profiles" ON public.staff_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can update their own profile" ON public.staff_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can update all staff profiles" ON public.staff_profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Appointments policies
CREATE POLICY "Anyone can create appointments" ON public.appointments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can view appointments" ON public.appointments
  FOR SELECT USING (
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Staff can view their assigned appointments" ON public.appointments
  FOR SELECT USING (
    assigned_staff_id = auth.uid()
  );

CREATE POLICY "Admins can update appointments" ON public.appointments
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can update their appointments" ON public.appointments
  FOR UPDATE USING (
    assigned_staff_id = auth.uid()
  );

-- Appointment logs policies
CREATE POLICY "Authenticated users can create logs" ON public.appointment_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can view logs" ON public.appointment_logs
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Routes policies
CREATE POLICY "Staff can view their routes" ON public.routes
  FOR SELECT USING (staff_id = auth.uid());

CREATE POLICY "Admins can view all routes" ON public.routes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can create routes" ON public.routes
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Staff can update their routes" ON public.routes
  FOR UPDATE USING (staff_id = auth.uid());

CREATE POLICY "Admins can update all routes" ON public.routes
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Field visit photos policies
CREATE POLICY "Staff can view photos for their appointments" ON public.field_visit_photos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.appointments
      WHERE appointments.id = appointment_id
        AND appointments.assigned_staff_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all photos" ON public.field_visit_photos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can upload photos" ON public.field_visit_photos
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Availability slots policies
CREATE POLICY "Anyone can view availability" ON public.availability_slots
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage availability" ON public.availability_slots
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Helper function to get available time slots
CREATE OR REPLACE FUNCTION get_available_slots(
  p_date DATE,
  p_area VARCHAR DEFAULT NULL
)
RETURNS TABLE (
  staff_id UUID,
  staff_name VARCHAR,
  time_window time_window,
  available_slots INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id AS staff_id,
    u.name AS staff_name,
    a.time_window,
    (a.max_bookings - a.current_bookings) AS available_slots
  FROM public.availability_slots a
  JOIN public.users u ON u.id = a.staff_id
  WHERE a.date = p_date
    AND a.is_available = true
    AND a.current_bookings < a.max_bookings
    AND (p_area IS NULL OR u.id IN (
      SELECT DISTINCT assigned_staff_id
      FROM public.appointments
      WHERE area = p_area AND assigned_staff_id IS NOT NULL
    ))
  ORDER BY a.time_window, u.name;
END;
$$ LANGUAGE plpgsql;

-- Function to create appointment log
CREATE OR REPLACE FUNCTION create_appointment_log()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.appointment_logs (appointment_id, action, message)
    VALUES (NEW.id, 'created', 'Appointment created');
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.status != OLD.status THEN
      INSERT INTO public.appointment_logs (appointment_id, user_id, action, message, metadata)
      VALUES (
        NEW.id,
        auth.uid(),
        'status_changed',
        'Status changed from ' || OLD.status || ' to ' || NEW.status,
        jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status)
      );
    END IF;
    IF NEW.assigned_staff_id IS DISTINCT FROM OLD.assigned_staff_id THEN
      INSERT INTO public.appointment_logs (appointment_id, user_id, action, message, metadata)
      VALUES (
        NEW.id,
        auth.uid(),
        'staff_assigned',
        'Staff assignment changed',
        jsonb_build_object('old_staff_id', OLD.assigned_staff_id, 'new_staff_id', NEW.assigned_staff_id)
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for automatic appointment logging
CREATE TRIGGER appointment_log_trigger
  AFTER INSERT OR UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION create_appointment_log();
