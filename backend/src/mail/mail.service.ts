import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('SMTP_HOST'),
      port: this.config.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.config.get<string>('SMTP_USER'),
        pass: this.config.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendWelcomeEmail(to: string, firstName: string) {
  const from = this.config.get<string>('SMTP_FROM') || 'noreply@event-platform.com';
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Welcome to Event Platform, ${firstName}!</h2>
      <p>Thanks for signing up. You can now discover events, RSVP, and see real-time attendee counts.</p>
      <p>Happy event hunting 🎉</p>
    </div>
  `;
  await this.sendMail({ to, from, subject: 'Welcome to Event Platform', html });
}

async sendRsvpNotification(to: string, eventTitle: string, status: string) {
  const from = this.config.get<string>('SMTP_FROM') || 'noreply@event-platform.com';
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>New RSVP for your event</h2>
      <p>Someone marked themselves as <strong>${status}</strong> for your event: <strong>${eventTitle}</strong>.</p>
    </div>
  `;
  await this.sendMail({ to, from, subject: 'New RSVP for your event', html });
}

  private async sendMail(options: { to: string; from: string; subject: string; html: string }) {
    try {
      await this.transporter.sendMail(options);
    } catch (e) {
      this.logger.error('Failed to send email', e);
    }
  }
}