// Database types
export type UserRole = 'admin' | 'staff';

export type AppointmentStatus =
  | 'requested'
  | 'confirmed'
  | 'rescheduled'
  | 'completed'
  | 'cancelled';

export type ProjectType = 'site_measurement' | 'consultation' | 'follow_up';

export type TimeWindow =
  | '09:00-12:00'
  | '12:00-15:00'
  | '15:00-18:00'
  | '18:00-21:00';

// User and Staff
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface StaffProfile {
  user_id: string;
  timezone: string;
  google_calendar_connected: boolean;
  google_calendar_id?: string;
  vehicle_info?: string;
  max_appointments_per_day?: number;
  working_hours_start?: string;
  working_hours_end?: string;
  user?: User;
}

// Appointments
export interface Appointment {
  id: string;
  client_name: string;
  phone: string;
  email: string;
  address_text: string;
  latitude?: number;
  longitude?: number;
  area: string;
  preferred_date: string;
  preferred_time_window: TimeWindow;
  status: AppointmentStatus;
  assigned_staff_id?: string;
  project_type: ProjectType;
  notes?: string;
  internal_notes?: string;
  duration_minutes?: number;
  completed_at?: string;
  cancelled_reason?: string;
  created_at: string;
  updated_at: string;
  staff?: User;
}

export interface AppointmentLog {
  id: string;
  appointment_id: string;
  user_id?: string;
  action: string;
  message: string;
  created_at: string;
  user?: User;
}

// Routes
export interface RouteStop {
  appointment_id: string;
  sequence: number;
  eta?: string;
  distance_from_previous?: number; // in kilometers
  travel_time_from_previous?: number; // in minutes
  appointment?: Appointment;
}

export interface Route {
  id: string;
  staff_id: string;
  date: string;
  stops: RouteStop[];
  total_distance?: number; // in kilometers
  total_time?: number; // in minutes
  optimized: boolean;
  optimization_method?: 'mapbox' | 'google' | 'heuristic';
  created_at: string;
  updated_at: string;
  staff?: User;
}

// Booking form
export interface BookingFormData {
  client_name: string;
  phone: string;
  email: string;
  address_text: string;
  area: string;
  preferred_date: string;
  preferred_time_window: TimeWindow;
  project_type: ProjectType;
  notes?: string;
  honeypot?: string; // Anti-spam field
}

// Calendar event
export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  backgroundColor?: string;
  borderColor?: string;
  extendedProps?: {
    appointment?: Appointment;
    status?: AppointmentStatus;
  };
}

// Notification
export interface NotificationTemplate {
  subject?: string;
  body: string;
  type: 'email' | 'sms' | 'whatsapp';
}

export interface NotificationData {
  to: string;
  template: NotificationTemplate;
  data?: Record<string, any>;
}

// Map
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface RouteSegment {
  from: Coordinates;
  to: Coordinates;
  distance: number;
  duration: number;
  geometry?: any; // GeoJSON geometry
}

// API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Filter and sort
export interface AppointmentFilters {
  status?: AppointmentStatus[];
  staff_id?: string;
  area?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
}

// Statistics
export interface DashboardStats {
  total_appointments: number;
  pending_requests: number;
  confirmed_today: number;
  completed_this_week: number;
  cancellation_rate: number;
  average_rating?: number;
}

// Field staff
export interface FieldVisit extends Appointment {
  photos?: string[];
  completion_notes?: string;
  client_signature?: string;
  started_at?: string;
  completed_at?: string;
}

// Google Calendar
export interface GoogleCalendarEvent {
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{
      method: 'email' | 'popup';
      minutes: number;
    }>;
  };
}
