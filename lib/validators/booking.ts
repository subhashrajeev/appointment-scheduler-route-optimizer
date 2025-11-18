import { z } from 'zod';

export const timeWindowEnum = z.enum([
  '09:00-12:00',
  '12:00-15:00',
  '15:00-18:00',
  '18:00-21:00',
]);

export const projectTypeEnum = z.enum([
  'site_measurement',
  'consultation',
  'follow_up',
]);

export const appointmentStatusEnum = z.enum([
  'requested',
  'confirmed',
  'rescheduled',
  'completed',
  'cancelled',
]);

export const bookingFormSchema = z.object({
  client_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .regex(
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
      'Please enter a valid phone number'
    ),
  email: z.string().email('Please enter a valid email address'),
  address_text: z
    .string()
    .min(10, 'Address must be at least 10 characters')
    .max(500),
  area: z.string().min(2, 'Area is required').max(100),
  preferred_date: z.string().refine(
    (date) => {
      const d = new Date(date);
      return d >= new Date(new Date().setHours(0, 0, 0, 0));
    },
    { message: 'Date must be today or in the future' }
  ),
  preferred_time_window: timeWindowEnum,
  project_type: projectTypeEnum,
  notes: z.string().max(1000).optional(),
  honeypot: z.string().max(0).optional(), // Anti-spam field, should be empty
});

export const updateAppointmentSchema = z.object({
  status: appointmentStatusEnum.optional(),
  assigned_staff_id: z.string().uuid().optional().nullable(),
  preferred_date: z.string().optional(),
  preferred_time_window: timeWindowEnum.optional(),
  internal_notes: z.string().max(2000).optional(),
  cancelled_reason: z.string().max(500).optional(),
  completed_at: z.string().datetime().optional().nullable(),
});

export const appointmentFiltersSchema = z.object({
  status: z.array(appointmentStatusEnum).optional(),
  staff_id: z.string().uuid().optional(),
  area: z.string().optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(100).default(20),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;
export type UpdateAppointmentData = z.infer<typeof updateAppointmentSchema>;
export type AppointmentFiltersData = z.infer<typeof appointmentFiltersSchema>;
