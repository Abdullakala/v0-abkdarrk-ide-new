import { AppError } from './errors'

interface LogContext {
  userId?: string
  projectId?: string
  endpoint?: string
  method?: string
  [key: string]: any
}

type LogLevel = 'info' | 'warn' | 'error' | 'debug'

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development'

  private formatLog(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toISOString()
    const logEntry = {
      timestamp,
      level,
      message,
      ...(context && { context }),
    }
    return JSON.stringify(logEntry)
  }

  info(message: string, context?: LogContext) {
    console.log(this.formatLog('info', message, context))
  }

  warn(message: string, context?: LogContext) {
    console.warn(this.formatLog('warn', message, context))
  }

  error(message: string, error?: Error | unknown, context?: LogContext) {
    const errorData = error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: this.isDevelopment ? error.stack : undefined,
    } : error

    console.error(this.formatLog('error', message, { ...context, error: errorData }))
  }

  debug(message: string, context?: LogContext) {
    if (this.isDevelopment) {
      console.debug(this.formatLog('debug', message, context))
    }
  }
}

export const logger = new Logger()
