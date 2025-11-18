import { createClient } from '@/lib/supabase/server';
import { User, UserRole } from '@/types';

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single();

  return user;
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  return user;
}

export async function requireRole(role: UserRole): Promise<User> {
  const user = await requireAuth();

  if (user.role !== role) {
    throw new Error('Forbidden: Insufficient permissions');
  }

  return user;
}

export async function requireAdmin(): Promise<User> {
  return requireRole('admin');
}

export async function isAdmin(userId?: string): Promise<boolean> {
  if (!userId) {
    const user = await getCurrentUser();
    userId = user?.id;
  }

  if (!userId) return false;

  const supabase = await createClient();
  const { data } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single();

  return data?.role === 'admin';
}

export async function canAccessAppointment(
  appointmentId: string,
  userId?: string
): Promise<boolean> {
  if (!userId) {
    const user = await getCurrentUser();
    userId = user?.id;
  }

  if (!userId) return false;

  // Check if user is admin
  if (await isAdmin(userId)) return true;

  // Check if user is assigned to the appointment
  const supabase = await createClient();
  const { data } = await supabase
    .from('appointments')
    .select('assigned_staff_id')
    .eq('id', appointmentId)
    .single();

  return data?.assigned_staff_id === userId;
}
