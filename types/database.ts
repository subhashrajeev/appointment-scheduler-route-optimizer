// Auto-generated Supabase types
// These should be regenerated using: npx supabase gen types typescript --local

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          role: 'admin' | 'staff'
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          role?: 'admin' | 'staff'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          role?: 'admin' | 'staff'
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      staff_profiles: {
        Row: {
          user_id: string
          timezone: string
          google_calendar_connected: boolean
          google_calendar_id: string | null
          google_refresh_token: string | null
          vehicle_info: string | null
          max_appointments_per_day: number | null
          working_hours_start: string | null
          working_hours_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          timezone?: string
          google_calendar_connected?: boolean
          google_calendar_id?: string | null
          google_refresh_token?: string | null
          vehicle_info?: string | null
          max_appointments_per_day?: number | null
          working_hours_start?: string | null
          working_hours_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          timezone?: string
          google_calendar_connected?: boolean
          google_calendar_id?: string | null
          google_refresh_token?: string | null
          vehicle_info?: string | null
          max_appointments_per_day?: number | null
          working_hours_start?: string | null
          working_hours_end?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      appointments: {
        Row: {
          id: string
          client_name: string
          phone: string
          email: string
          address_text: string
          latitude: number | null
          longitude: number | null
          area: string
          preferred_date: string
          preferred_time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          status: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'
          assigned_staff_id: string | null
          project_type: 'site_measurement' | 'consultation' | 'follow_up'
          notes: string | null
          internal_notes: string | null
          duration_minutes: number | null
          completed_at: string | null
          cancelled_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_name: string
          phone: string
          email: string
          address_text: string
          latitude?: number | null
          longitude?: number | null
          area: string
          preferred_date: string
          preferred_time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          status?: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'
          assigned_staff_id?: string | null
          project_type: 'site_measurement' | 'consultation' | 'follow_up'
          notes?: string | null
          internal_notes?: string | null
          duration_minutes?: number | null
          completed_at?: string | null
          cancelled_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_name?: string
          phone?: string
          email?: string
          address_text?: string
          latitude?: number | null
          longitude?: number | null
          area?: string
          preferred_date?: string
          preferred_time_window?: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          status?: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'
          assigned_staff_id?: string | null
          project_type?: 'site_measurement' | 'consultation' | 'follow_up'
          notes?: string | null
          internal_notes?: string | null
          duration_minutes?: number | null
          completed_at?: string | null
          cancelled_reason?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      appointment_logs: {
        Row: {
          id: string
          appointment_id: string
          user_id: string | null
          action: string
          message: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          appointment_id: string
          user_id?: string | null
          action: string
          message?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          appointment_id?: string
          user_id?: string | null
          action?: string
          message?: string | null
          metadata?: Json | null
          created_at?: string
        }
      }
      routes: {
        Row: {
          id: string
          staff_id: string
          date: string
          stops: Json
          total_distance: number | null
          total_time: number | null
          optimized: boolean
          optimization_method: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          staff_id: string
          date: string
          stops?: Json
          total_distance?: number | null
          total_time?: number | null
          optimized?: boolean
          optimization_method?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          staff_id?: string
          date?: string
          stops?: Json
          total_distance?: number | null
          total_time?: number | null
          optimized?: boolean
          optimization_method?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      field_visit_photos: {
        Row: {
          id: string
          appointment_id: string
          photo_url: string
          caption: string | null
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          appointment_id: string
          photo_url: string
          caption?: string | null
          uploaded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          appointment_id?: string
          photo_url?: string
          caption?: string | null
          uploaded_by?: string | null
          created_at?: string
        }
      }
      availability_slots: {
        Row: {
          id: string
          staff_id: string | null
          date: string
          time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          is_available: boolean
          max_bookings: number
          current_bookings: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          staff_id?: string | null
          date: string
          time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          is_available?: boolean
          max_bookings?: number
          current_bookings?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          staff_id?: string | null
          date?: string
          time_window?: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          is_available?: boolean
          max_bookings?: number
          current_bookings?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_available_slots: {
        Args: {
          p_date: string
          p_area?: string
        }
        Returns: {
          staff_id: string
          staff_name: string
          time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
          available_slots: number
        }[]
      }
    }
    Enums: {
      user_role: 'admin' | 'staff'
      appointment_status: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'
      project_type: 'site_measurement' | 'consultation' | 'follow_up'
      time_window: '09:00-12:00' | '12:00-15:00' | '15:00-18:00' | '18:00-21:00'
    }
  }
}
