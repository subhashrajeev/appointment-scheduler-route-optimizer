/**
 * Seed Script for IVR INTERIORS Appointment Scheduler
 *
 * This script creates sample data for testing:
 * - 5 staff users (1 admin, 4 staff)
 * - 10 sample appointments across different areas in Bangalore
 *
 * Usage:
 * 1. Set up your Supabase project and update .env.local
 * 2. Run migrations to create database tables
 * 3. Run: npx tsx scripts/seed.ts
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials. Check your .env.local file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Sample data
const staffData = [
  {
    email: 'admin@ivrinteriors.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    phone: '+919876543210',
  },
  {
    email: 'rajesh@ivrinteriors.com',
    password: 'staff123',
    name: 'Rajesh Kumar',
    role: 'staff',
    phone: '+919876543211',
  },
  {
    email: 'priya@ivrinteriors.com',
    password: 'staff123',
    name: 'Priya Sharma',
    role: 'staff',
    phone: '+919876543212',
  },
  {
    email: 'amit@ivrinteriors.com',
    password: 'staff123',
    name: 'Amit Patel',
    role: 'staff',
    phone: '+919876543213',
  },
  {
    email: 'neha@ivrinteriors.com',
    password: 'staff123',
    name: 'Neha Singh',
    role: 'staff',
    phone: '+919876543214',
  },
];

const appointmentsData = [
  {
    client_name: 'Arjun Reddy',
    phone: '+919876500001',
    email: 'arjun.reddy@example.com',
    address_text: 'Flat 301, Green Park Apartments, 10th Main Road',
    latitude: 12.9352,
    longitude: 77.6245,
    area: 'Koramangala',
    preferred_date: getDateFromToday(2),
    preferred_time_window: '09:00-12:00',
    project_type: 'site_measurement',
    status: 'confirmed',
    notes: 'Please call before arriving',
  },
  {
    client_name: 'Lakshmi Menon',
    phone: '+919876500002',
    email: 'lakshmi.menon@example.com',
    address_text: 'Villa 12, Rainbow Colony, 5th Cross',
    latitude: 12.9716,
    longitude: 77.5946,
    area: 'Indiranagar',
    preferred_date: getDateFromToday(2),
    preferred_time_window: '12:00-15:00',
    project_type: 'consultation',
    status: 'confirmed',
    notes: 'Looking for modular kitchen design',
  },
  {
    client_name: 'Vikram Singh',
    phone: '+919876500003',
    email: 'vikram.singh@example.com',
    address_text: 'House 45, Brigade Road, Near Forum Mall',
    latitude: 12.9698,
    longitude: 77.6053,
    area: 'Brigade Road',
    preferred_date: getDateFromToday(3),
    preferred_time_window: '09:00-12:00',
    project_type: 'site_measurement',
    status: 'confirmed',
  },
  {
    client_name: 'Divya Krishnan',
    phone: '+919876500004',
    email: 'divya.k@example.com',
    address_text: 'Flat 501, Tech Tower, Outer Ring Road',
    latitude: 12.9279,
    longitude: 77.6271,
    area: 'HSR Layout',
    preferred_date: getDateFromToday(1),
    preferred_time_window: '15:00-18:00',
    project_type: 'follow_up',
    status: 'requested',
    notes: 'Follow up for previous consultation',
  },
  {
    client_name: 'Rahul Desai',
    phone: '+919876500005',
    email: 'rahul.desai@example.com',
    address_text: 'Apt 202, Silver Oaks, 100 Feet Road',
    latitude: 12.9165,
    longitude: 77.6101,
    area: 'BTM Layout',
    preferred_date: getDateFromToday(2),
    preferred_time_window: '09:00-12:00',
    project_type: 'site_measurement',
    status: 'confirmed',
  },
  {
    client_name: 'Sneha Iyer',
    phone: '+919876500006',
    email: 'sneha.iyer@example.com',
    address_text: 'House 78, Jayanagar 4th Block, 11th Main',
    latitude: 12.9250,
    longitude: 77.5937,
    area: 'Jayanagar',
    preferred_date: getDateFromToday(4),
    preferred_time_window: '12:00-15:00',
    project_type: 'consultation',
    status: 'requested',
    notes: 'Interior design for 3BHK apartment',
  },
  {
    client_name: 'Karthik Rao',
    phone: '+919876500007',
    email: 'karthik.rao@example.com',
    address_text: 'Flat 1203, Prestige Towers, Whitefield Road',
    latitude: 12.9698,
    longitude: 77.7499,
    area: 'Whitefield',
    preferred_date: getDateFromToday(5),
    preferred_time_window: '09:00-12:00',
    project_type: 'site_measurement',
    status: 'confirmed',
  },
  {
    client_name: 'Anjali Gupta',
    phone: '+919876500008',
    email: 'anjali.gupta@example.com',
    address_text: 'Villa 34, Palm Meadows, Sarjapur Road',
    latitude: 12.8698,
    longitude: 77.6931,
    area: 'Sarjapur',
    preferred_date: getDateFromToday(3),
    preferred_time_window: '15:00-18:00',
    project_type: 'consultation',
    status: 'confirmed',
    notes: 'Want to see portfolio of previous work',
  },
  {
    client_name: 'Suresh Nair',
    phone: '+919876500009',
    email: 'suresh.nair@example.com',
    address_text: 'Flat 601, Sobha Dream Gardens, Thanisandra',
    latitude: 13.0569,
    longitude: 77.6499,
    area: 'Thanisandra',
    preferred_date: getDateFromToday(6),
    preferred_time_window: '09:00-12:00',
    project_type: 'site_measurement',
    status: 'requested',
  },
  {
    client_name: 'Meera Kapoor',
    phone: '+919876500010',
    email: 'meera.kapoor@example.com',
    address_text: 'House 89, Dollars Colony, JP Nagar',
    latitude: 12.9081,
    longitude: 77.5855,
    area: 'JP Nagar',
    preferred_date: getDateFromToday(7),
    preferred_time_window: '12:00-15:00',
    project_type: 'follow_up',
    status: 'requested',
    notes: 'Revisit after initial measurements',
  },
];

function getDateFromToday(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

async function seed() {
  console.log('🌱 Starting seed process...\n');

  try {
    // Create staff users
    console.log('Creating staff users...');
    const createdUsers = [];

    for (const staff of staffData) {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: staff.email,
        password: staff.password,
        email_confirm: true,
      });

      if (authError) {
        if (authError.message.includes('already')) {
          console.log(`  ⚠️  User ${staff.email} already exists, skipping...`);
          continue;
        }
        throw authError;
      }

      // Create user profile
      const { error: profileError } = await supabase.from('users').insert({
        id: authData.user.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        phone: staff.phone,
      });

      if (profileError) {
        console.error(`  ❌ Error creating profile for ${staff.email}:`, profileError);
        continue;
      }

      // Create staff profile
      if (staff.role === 'staff') {
        await supabase.from('staff_profiles').insert({
          user_id: authData.user.id,
          timezone: 'Asia/Kolkata',
          vehicle_info: 'Company Vehicle',
        });
      }

      createdUsers.push({ id: authData.user.id, ...staff });
      console.log(`  ✅ Created user: ${staff.name} (${staff.email})`);
    }

    console.log(`\n✅ Created ${createdUsers.length} users\n`);

    // Get staff users for appointment assignment
    const staffUsers = createdUsers.filter((u) => u.role === 'staff');

    // Create appointments
    console.log('Creating sample appointments...');
    let createdCount = 0;

    for (const [index, appointment] of appointmentsData.entries()) {
      // Assign to staff (round-robin)
      const assignedStaff = staffUsers[index % staffUsers.length];

      const { error } = await supabase.from('appointments').insert({
        ...appointment,
        assigned_staff_id: appointment.status === 'confirmed' ? assignedStaff.id : null,
      });

      if (error) {
        console.error(`  ❌ Error creating appointment for ${appointment.client_name}:`, error);
        continue;
      }

      createdCount++;
      console.log(`  ✅ Created appointment: ${appointment.client_name} (${appointment.area})`);
    }

    console.log(`\n✅ Created ${createdCount} appointments\n`);

    console.log('═'.repeat(60));
    console.log('✨ Seed completed successfully!\n');
    console.log('Login credentials:');
    console.log('  Admin: admin@ivrinteriors.com / admin123');
    console.log('  Staff: rajesh@ivrinteriors.com / staff123');
    console.log('         priya@ivrinteriors.com / staff123');
    console.log('         (and more...)');
    console.log('═'.repeat(60));
  } catch (error) {
    console.error('\n❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
