import { LoggerService } from '@nestjs/common';

import * as winston from 'winston';
import 'winston-daily-rotate-file';

export class WinstonLogger implements LoggerService {
  private logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.json(),
        winston.format.colorize(),
        winston.format.prettyPrint(),
        winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ss.SSS' }),
        winston.format.printf((info) => `[${info.timestamp as string}]:[${info.level}]:[${info.message as string}]`),
      ),
      defaultMeta: { service: 'hrx-api' },
      transports: [new winston.transports.Console()],
    });

    if (process.env.NODE_ENV === 'development') {
      const rotateFileTransport = new winston.transports.DailyRotateFile({
        level: 'info',
        filename: 'src/logs/hrx-api-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
      });

      this.logger.add(rotateFileTransport);
    }
  }

  log(message: string) {
    this.logger.info(message);
  }

  error(message: string, trace: string) {
    this.logger.error(`${message} - Trace: ${trace}`);
  }

  warn(message: string) {
    this.logger.warn(message);
  }

  debug(message: string) {
    this.logger.debug(message);
  }

  verbose(message: string) {
    this.logger.verbose(message);
  }
}
