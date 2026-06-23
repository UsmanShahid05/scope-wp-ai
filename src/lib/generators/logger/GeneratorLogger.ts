/**
 * ScopeWP AI - Generator Logger
 * 
 * Structured logging for generator execution
 */

import { GeneratorLogger, LogEntry } from '../types'

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

/**
 * Console-based logger for generators
 * Stores logs in memory and outputs to console
 */
export class ConsoleGeneratorLogger implements GeneratorLogger {
  private logLevel: LogLevel = LogLevel.INFO
  private logs: LogEntry[] = []
  private isDevelopment: boolean = process.env.NODE_ENV === 'development'

  constructor(logLevel: LogLevel = LogLevel.INFO) {
    this.logLevel = logLevel
  }

  /**
   * Set log level
   */
  setLogLevel(level: LogLevel): void {
    this.logLevel = level
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    if (this.logLevel <= LogLevel.DEBUG) {
      this.log('DEBUG', message, data)
    }
  }

  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    if (this.logLevel <= LogLevel.INFO) {
      this.log('INFO', message, data)
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    if (this.logLevel <= LogLevel.WARN) {
      this.log('WARN', message, data)
    }
  }

  /**
   * Log error message
   */
  error(message: string, data?: any): void {
    if (this.logLevel <= LogLevel.ERROR) {
      this.log('ERROR', message, data)
    }
  }

  /**
   * Internal log method
   */
  private log(level: string, message: string, data?: any): void {
    const timestamp = new Date().toISOString()

    const entry: LogEntry = {
      timestamp,
      level: level as 'DEBUG' | 'INFO' | 'WARN' | 'ERROR',
      message,
      data,
    }

    this.logs.push(entry)

    // Console output in development
    if (this.isDevelopment) {
      const prefix = `[${timestamp}] [${level}]`
      if (data) {
        console.log(prefix, message, data)
      } else {
        console.log(prefix, message)
      }
    }
  }

  /**
   * Get all logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs]
  }

  /**
   * Clear logs
   */
  clearLogs(): void {
    this.logs = []
  }

  /**
   * Get logs as JSON string
   */
  getLogsAsJSON(): string {
    return JSON.stringify(this.logs, null, 2)
  }

  /**
   * Get logs by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    const levelNames: Record<LogLevel, string> = {
      [LogLevel.DEBUG]: 'DEBUG',
      [LogLevel.INFO]: 'INFO',
      [LogLevel.WARN]: 'WARN',
      [LogLevel.ERROR]: 'ERROR',
    }

    return this.logs.filter(log => log.level === levelNames[level])
  }

  /**
   * Get error logs
   */
  getErrors(): LogEntry[] {
    return this.getLogsByLevel(LogLevel.ERROR)
  }

  /**
   * Get warning logs
   */
  getWarnings(): LogEntry[] {
    return this.getLogsByLevel(LogLevel.WARN)
  }
}