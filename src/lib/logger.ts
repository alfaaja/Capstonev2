type LogMetadata = Record<string, unknown> | undefined;

const isDevelopment = process.env.NODE_ENV !== 'production';

export const logger = {
  debug(message: string, metadata?: LogMetadata) {
    if (isDevelopment) {
      console.debug(`[Capstone] ${message}`, metadata ?? '');
    }
  },
  info(message: string, metadata?: LogMetadata) {
    console.info(`[Capstone] ${message}`, metadata ?? '');
  },
  warn(message: string, metadata?: LogMetadata) {
    console.warn(`[Capstone] ${message}`, metadata ?? '');
  },
  error(message: string, metadata?: LogMetadata) {
    console.error(`[Capstone] ${message}`, metadata ?? '');
  },
};
