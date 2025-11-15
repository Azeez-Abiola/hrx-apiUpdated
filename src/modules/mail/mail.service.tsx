import { Resend } from 'resend';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { BatchEmailOptions, SingleEmailOptions } from './interfaces/mail.interface';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private from: string;
  private resend: Resend;

  constructor(private readonly configService: ConfigService) {
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
    const fromEmail = this.configService.get<string>('RESEND_DOMAIN');

    if (!resendApiKey || !fromEmail) {
      throw new Error('Invalid configuration for resend: One or more missing params!');
    }

    this.resend = new Resend(resendApiKey);
    this.from = fromEmail;
  }

  async sendMail({ subject, text, to, react }: SingleEmailOptions): Promise<boolean> {
    try {
      const response = await this.resend.emails.send({
        from: this.from,
        subject,
        to,
        text,
        react,
      });

      this.logger.log(`Email sent successfully: ${JSON.stringify(response)}`);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return true;
    } catch (error) {
      this.logger.error('Failed to send email', error);

      return false;
    }
  }

  async sendBatch({ data }: BatchEmailOptions): Promise<boolean> {
    try {
      const batchEmailOptions = data.map((option) => ({
        subject: option.subject,
        to: option.to,
        text: option.text,
        option: option.react,
        from: this.from,
      }));

      const response = await this.resend.batch.send(batchEmailOptions);

      this.logger.log(`Batch emails sent successfully: ${JSON.stringify(response)}`);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return true;
    } catch (error) {
      this.logger.error('Failed to send batch emails', error);

      return false;
    }
  }
}
