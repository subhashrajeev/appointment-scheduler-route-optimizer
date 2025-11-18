# IVR INTERIORS - Appointment Scheduler + Route Optimizer

A production-ready web application for managing client site visits with intelligent route optimization. Built for IVR INTERIORS to streamline appointment scheduling and optimize field staff routing.

## 🎯 Features

### Public Booking
- Simple, mobile-friendly booking form
- Real-time availability checking
- Anti-spam protection (honeypot)
- Automatic address geocoding
- Email confirmations

### Internal Scheduler Dashboard
- Calendar view (week/month) with appointments
- Appointment management (approve/reschedule/cancel)
- Filters by staff, area, and status
- Role-based access control (Admin/Staff)
- Drag-and-drop rescheduling

### Route Optimizer
- Dual-mode optimization:
  - **Mode A**: Mapbox Directions API (production)
  - **Mode B**: Heuristic nearest-neighbor algorithm (fallback)
- Optimized visit sequences for minimum driving time
- Distance and time estimates
- Interactive map display
- Exportable routes

### Notifications
- Email notifications (SMTP)
- WhatsApp message templates
- SMS integration stubs (Twilio)
- Automated reminders

### Mobile Field Interface
- View daily routes
- Mark visits as complete
- Upload photos
- Add completion notes

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Maps**: Mapbox GL JS
- **Calendar**: FullCalendar
- **Animations**: Framer Motion
- **Validation**: Zod
- **Forms**: React Hook Form

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Mapbox account (optional, for production routing)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd appointment-scheduler-route-optimizer
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your project URL and anon key
4. Go to Project Settings > Database and run the migration:

```bash
# Copy the SQL from supabase/migrations/001_initial_schema.sql
# Paste and run it in the Supabase SQL Editor
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Mapbox (optional)
NEXT_PUBLIC_MAPBOX_API_KEY=your_mapbox_api_key

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM=noreply@ivrinteriors.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Seed Sample Data

```bash
npx tsx scripts/seed.ts
```

This creates:
- 5 staff users (1 admin + 4 staff)
- 10 sample appointments across Bangalore

**Login Credentials:**
- Admin: `admin@ivrinteriors.com` / `admin123`
- Staff: `rajesh@ivrinteriors.com` / `staff123`

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## 🚀 Deployment to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure environment variables (copy from `.env.local`)
5. Click "Deploy"

### 3. Set Environment Variables in Vercel

Go to Project Settings > Environment Variables and add all variables from `.env.local`.

**Important:** Make sure to add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_MAPBOX_API_KEY` (if using Mapbox)

## 🗺️ Map Integration

### Mapbox Setup

1. Sign up at [mapbox.com](https://www.mapbox.com/)
2. Create an access token
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_MAPBOX_API_KEY=your_token_here
   ```

### Fallback Mode

If no Mapbox key is configured, the app automatically uses a heuristic nearest-neighbor algorithm for route optimization.

## 📧 Email Configuration

### Gmail Setup

1. Enable 2-factor authentication on your Google account
2. Generate an App Password:
   - Go to Google Account > Security > App Passwords
   - Create a new app password
3. Add to `.env.local`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   ```

### Other SMTP Providers

Update `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD` for your provider.

## 📱 WhatsApp Integration

The app generates WhatsApp Web links for notifications:

```typescript
import { generateWhatsAppNotification } from '@/lib/utils/notifications';

const link = generateWhatsAppNotification(phone, message);
```

For WhatsApp Business API integration, update the `WHATSAPP_API_URL` in `.env.local`.

## 📞 SMS Integration (Twilio)

### Setup Instructions

1. Sign up at [twilio.com](https://www.twilio.com/)
2. Get your Account SID, Auth Token, and Phone Number
3. Add to `.env.local`:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=your_twilio_number
   ```
4. Install Twilio SDK:
   ```bash
   npm install twilio
   ```
5. Uncomment Twilio code in `lib/utils/notifications.ts`

## 📅 Google Calendar Integration (Stub)

The app includes stubs for Google Calendar OAuth integration.

### Setup Instructions

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google Calendar API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/google/callback`
6. Add to `.env.local`:
   ```
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   ```

Implementation files to complete:
- `app/api/auth/google/callback/route.ts`
- `lib/utils/google-calendar.ts`

## 🧪 Testing

### Run Unit Tests

```bash
npm test
```

Test files are located in:
- `__tests__/routing/optimizer.test.ts`
- `__tests__/routing/heuristic.test.ts`

## 📁 Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── appointments/ # Appointment CRUD
│   │   ├── auth/        # Authentication
│   │   ├── routes/      # Route optimization
│   │   └── notifications/ # Notifications
│   ├── book/            # Public booking page
│   ├── dashboard/       # Internal dashboard
│   ├── field/           # Field staff interface
│   └── login/           # Login page
├── components/
│   ├── dashboard/       # Dashboard components
│   ├── calendar/        # Calendar components
│   ├── map/            # Map components
│   └── ui/             # Reusable UI components
├── lib/
│   ├── routing/         # Route optimization logic
│   │   ├── optimizer.ts # Main optimizer
│   │   ├── mapbox.ts   # Mapbox integration
│   │   └── heuristic.ts # Fallback algorithm
│   ├── supabase/        # Supabase clients
│   ├── utils/           # Utilities
│   │   ├── auth.ts      # Auth helpers
│   │   ├── notifications.ts # Notification system
│   │   └── index.ts     # Common utilities
│   └── validators/      # Zod schemas
├── supabase/
│   └── migrations/      # Database migrations
├── scripts/
│   └── seed.ts         # Seed script
└── types/              # TypeScript types
```

## 🔐 Security Features

- Row Level Security (RLS) in Supabase
- Rate limiting on booking endpoint
- Honeypot anti-spam protection
- Role-based access control
- Input validation with Zod
- SQL injection prevention
- XSS protection

## 📊 Database Schema

### Tables

- `users` - User accounts (admin/staff)
- `staff_profiles` - Extended staff information
- `appointments` - Client appointments
- `appointment_logs` - Audit trail
- `routes` - Optimized daily routes
- `field_visit_photos` - Photos from site visits
- `availability_slots` - Available time slots

See `supabase/migrations/001_initial_schema.sql` for full schema.

## 🔄 API Endpoints

### Public
- `POST /api/appointments` - Create booking request

### Authenticated
- `GET /api/appointments` - List appointments
- `GET /api/appointments/[id]` - Get appointment details
- `PATCH /api/appointments/[id]` - Update appointment
- `POST /api/routes` - Generate optimized route
- `GET /api/routes` - Get saved route

## 🎨 Customization

### Branding

Update in `.env.local`:
```env
NEXT_PUBLIC_COMPANY_NAME=Your Company Name
```

### Colors

Edit `app/globals.css` to change color scheme:
```css
:root {
  --primary: #2563eb;  /* Blue */
  --accent: #10b981;   /* Green */
  /* ... */
}
```

## 🐛 Troubleshooting

### Supabase Connection Issues

1. Verify `.env.local` has correct credentials
2. Check Supabase project is active
3. Ensure migrations have been run

### Mapbox Not Working

1. Verify API key is correct
2. Check Mapbox account has Directions API enabled
3. App will fall back to heuristic mode if Mapbox fails

### Email Not Sending

1. Check SMTP credentials
2. For Gmail, ensure App Password is used (not regular password)
3. Check firewall isn't blocking port 587

## 📝 License

This project is proprietary software for IVR INTERIORS.

## 🤝 Support

For issues or questions:
- Create an issue in the repository
- Contact: admin@ivrinteriors.com

## 🎉 Credits

Built with ❤️ for IVR INTERIORS

---

**Version**: 1.0.0
**Last Updated**: November 2024
