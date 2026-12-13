import winston from 'winston';

const format = winston.format.printf(({ level, message, error }) =>
  `[${new Date().toISOString()}] [${level}] ${message}${error ? `\n${error.stack ?? error}`: ''}`
);

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production'
    ? process.env.LOG_LEVEL || 'info'
    : 'debug',
  format: winston.format.errors({ stack: true }),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize({ level: true }),
        format
      ),
    }),
    new winston.transports.File({
      level: 'error',
      format: format,
      filename: 'error.log',
      dirname: 'logs',
      maxsize: 1024 * 1024 * 5,
      zippedArchive: true,
      maxFiles: 5,
      tailable: true,
      lazy: true
    }),
  ],
});
