/**
 * Notification System
 *
 * Handles sending notifications via Email, WhatsApp, and SMS
 * Provides templates and integration stubs for various notification types
 */

import nodemailer from 'nodemailer';
import { Appointment, User } from '@/types';
import { formatDate, formatPhoneNumber, generateWhatsAppLink } from './index';

// Email configuration
const emailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
};

// Email transporter (create once and reuse)
let emailTransporter: nodemailer.Transporter | null = null;

function getEmailTransporter() {
  if (!emailTransporter && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    emailTransporter = nodemailer.createTransport(emailConfig);
  }
  return emailTransporter;
}

// ============================================================================
// EMAIL NOTIFICATIONS
// ============================================================================

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<boolean> {
  const transporter = getEmailTransporter();

  if (!transporter) {
    console.warn('Email transporter not configured. Set SMTP_* environment variables.');
    return false;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text: text || subject,
      html,
    });

    console.log(`Email sent to ${to}: ${subject}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

export async function sendAppointmentConfirmationEmail(
  appointment: Appointment
): Promise<boolean> {
  const subject = `Appointment Confirmed - ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Your Appointment is Confirmed!</h2>

      <p>Dear ${appointment.client_name},</p>

      <p>Thank you for booking with ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}. Your appointment has been confirmed.</p>

      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Appointment Details</h3>
        <p><strong>Date:</strong> ${formatDate(appointment.preferred_date)}</p>
        <p><strong>Time Window:</strong> ${appointment.preferred_time_window}</p>
        <p><strong>Type:</strong> ${appointment.project_type}</p>
        <p><strong>Location:</strong> ${appointment.address_text}, ${appointment.area}</p>
        ${appointment.notes ? `<p><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
      </div>

      <p>Our team will arrive during the specified time window. Please ensure someone is available at the location.</p>

      <p>If you need to reschedule or have any questions, please contact us:</p>
      <ul>
        <li>Phone: ${appointment.phone}</li>
        <li>Email: ${process.env.EMAIL_FROM}</li>
      </ul>

      <p>We look forward to serving you!</p>

      <p style="margin-top: 30px;">
        Best regards,<br/>
        <strong>${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}</strong>
      </p>
    </div>
  `;

  const text = `
Your Appointment is Confirmed!

Dear ${appointment.client_name},

Appointment Details:
- Date: ${formatDate(appointment.preferred_date)}
- Time: ${appointment.preferred_time_window}
- Type: ${appointment.project_type}
- Location: ${appointment.address_text}, ${appointment.area}

Thank you for booking with ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}.
  `.trim();

  return await sendEmail(appointment.email, subject, html, text);
}

export async function sendAppointmentReminderEmail(
  appointment: Appointment
): Promise<boolean> {
  const subject = `Reminder: Appointment Tomorrow - ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Appointment Reminder</h2>

      <p>Dear ${appointment.client_name},</p>

      <p>This is a friendly reminder about your upcoming appointment.</p>

      <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
        <h3 style="margin-top: 0;">Tomorrow's Appointment</h3>
        <p><strong>Date:</strong> ${formatDate(appointment.preferred_date)}</p>
        <p><strong>Time:</strong> ${appointment.preferred_time_window}</p>
        <p><strong>Location:</strong> ${appointment.address_text}, ${appointment.area}</p>
      </div>

      <p>Please ensure someone is available at the location during the specified time window.</p>

      <p>If you need to reschedule, please contact us as soon as possible.</p>

      <p style="margin-top: 30px;">
        Best regards,<br/>
        <strong>${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}</strong>
      </p>
    </div>
  `;

  return await sendEmail(appointment.email, subject, html);
}

export async function sendAppointmentCancellationEmail(
  appointment: Appointment,
  reason?: string
): Promise<boolean> {
  const subject = `Appointment Cancelled - ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ef4444;">Appointment Cancelled</h2>

      <p>Dear ${appointment.client_name},</p>

      <p>Your appointment scheduled for ${formatDate(appointment.preferred_date)} at ${appointment.preferred_time_window} has been cancelled.</p>

      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}

      <p>If you would like to reschedule, please contact us or book a new appointment.</p>

      <p style="margin-top: 30px;">
        Best regards,<br/>
        <strong>${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}</strong>
      </p>
    </div>
  `;

  return await sendEmail(appointment.email, subject, html);
}

// ============================================================================
// WHATSAPP NOTIFICATIONS
// ============================================================================

/**
 * Generate WhatsApp message link
 * Opens WhatsApp with pre-filled message
 */
export function generateWhatsAppNotification(
  phone: string,
  message: string
): string {
  return generateWhatsAppLink(phone, message);
}

export function getAppointmentConfirmationWhatsApp(
  appointment: Appointment
): string {
  const message = `
Hello ${appointment.client_name}! 🎉

Your appointment with ${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'} is CONFIRMED!

📅 Date: ${formatDate(appointment.preferred_date)}
🕐 Time: ${appointment.preferred_time_window}
📍 Location: ${appointment.address_text}, ${appointment.area}

Our team will arrive during the time window. Please ensure someone is available.

Need to reschedule? Just reply to this message!

Thank you for choosing us! ✨
  `.trim();

  return generateWhatsAppNotification(appointment.phone, message);
}

export function getAppointmentReminderWhatsApp(
  appointment: Appointment
): string {
  const message = `
Hello ${appointment.client_name}! 👋

This is a reminder about your appointment TOMORROW:

📅 Date: ${formatDate(appointment.preferred_date)}
🕐 Time: ${appointment.preferred_time_window}
📍 Location: ${appointment.address_text}, ${appointment.area}

See you soon! 😊

${process.env.NEXT_PUBLIC_COMPANY_NAME || 'IVR INTERIORS'}
  `.trim();

  return generateWhatsAppNotification(appointment.phone, message);
}

// ============================================================================
// SMS NOTIFICATIONS (Twilio stub)
// ============================================================================

/**
 * Send SMS via Twilio
 * This is a stub implementation. Configure Twilio credentials in .env
 *
 * Setup Instructions:
 * 1. Sign up for Twilio: https://www.twilio.com/
 * 2. Get your Account SID, Auth Token, and Phone Number
 * 3. Add to .env:
 *    TWILIO_ACCOUNT_SID=your_account_sid
 *    TWILIO_AUTH_TOKEN=your_auth_token
 *    TWILIO_PHONE_NUMBER=your_twilio_phone
 * 4. Install Twilio SDK: npm install twilio
 * 5. Uncomment the code below
 */

export async function sendSMS(
  to: string,
  message: string
): Promise<boolean> {
  // Twilio implementation stub
  // Uncomment and configure when ready to use

  /*
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    console.warn('Twilio not configured. Set TWILIO_* environment variables.');
    return false;
  }

  try {
    const twilio = require('twilio');
    const client = twilio(accountSid, authToken);

    await client.messages.create({
      body: message,
      from: fromNumber,
      to: to,
    });

    console.log(`SMS sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending SMS:', error);
    return false;
  }
  */

  console.log(`SMS stub: Would send to ${to}: ${message}`);
  return true;
}

export async function sendAppointmentReminderSMS(
  appointment: Appointment
): Promise<boolean> {
  const message = `Reminder: Your appointment with ${process.env.NEXT_PUBLIC_COMPANY_NAME} is tomorrow ${formatDate(appointment.preferred_date)} at ${appointment.preferred_time_window}. Location: ${appointment.address_text}`;

  return await sendSMS(appointment.phone, message);
}

// ============================================================================
// STAFF NOTIFICATIONS
// ============================================================================

export async function notifyStaffOfNewAppointment(
  staff: User,
  appointment: Appointment
): Promise<boolean> {
  const subject = `New Appointment Assigned`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">New Appointment Assigned</h2>

      <p>Hello ${staff.name},</p>

      <p>A new appointment has been assigned to you.</p>

      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Appointment Details</h3>
        <p><strong>Client:</strong> ${appointment.client_name}</p>
        <p><strong>Phone:</strong> ${formatPhoneNumber(appointment.phone)}</p>
        <p><strong>Date:</strong> ${formatDate(appointment.preferred_date)}</p>
        <p><strong>Time:</strong> ${appointment.preferred_time_window}</p>
        <p><strong>Location:</strong> ${appointment.address_text}, ${appointment.area}</p>
        <p><strong>Type:</strong> ${appointment.project_type}</p>
        ${appointment.internal_notes ? `<p><strong>Notes:</strong> ${appointment.internal_notes}</p>` : ''}
      </div>

      <p>Please review the appointment details in your dashboard.</p>

      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 10px;">
        View Dashboard
      </a>
    </div>
  `;

  return await sendEmail(staff.email, subject, html);
}

// ============================================================================
// BATCH NOTIFICATIONS
// ============================================================================

/**
 * Send reminder notifications to all clients with appointments tomorrow
 */
export async function sendDailyReminders(): Promise<{
  sent: number;
  failed: number;
}> {
  // This would be called by a cron job or scheduled task
  // Implementation would fetch appointments for tomorrow and send reminders

  console.log('Daily reminders job would run here');

  return {
    sent: 0,
    failed: 0,
  };
}
