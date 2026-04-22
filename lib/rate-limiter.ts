import { RateLimitError } from './errors'
import { logger } from './logger'

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

class RateLimiter {
  private store: RateLimitStore = {}
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // تنظيف البيانات القديمة كل 10 دقائق
    this.cleanupInterval = setInterval(() => this.cleanup(), 10 * 60 * 1000)
  }

  private getKey(identifier: string, endpoint: string): string {
    return `${identifier}:${endpoint}`
  }

  private cleanup() {
    const now = Date.now()
    let cleaned = 0

    for (const key in this.store) {
      if (this.store[key].resetTime < now) {
        delete this.store[key]
        cleaned++
      }
    }

    if (cleaned > 0) {
      logger.debug(`Rate limit cleanup: removed ${cleaned} entries`)
    }
  }

  checkLimit(
    identifier: string,
    endpoint: string,
    limit = 100,
    windowMs = 60 * 1000 // 1 minute default
  ): boolean {
    const key = this.getKey(identifier, endpoint)
    const now = Date.now()

    if (!this.store[key]) {
      this.store[key] = {
        count: 1,
        resetTime: now + windowMs,
      }
      return true
    }

    const record = this.store[key]

    if (now > record.resetTime) {
      // نافذة جديدة
      record.count = 1
      record.resetTime = now + windowMs
      return true
    }

    record.count++

    if (record.count > limit) {
      logger.warn('Rate limit exceeded', {
        identifier,
        endpoint,
        count: record.count,
        limit,
      })
      throw new RateLimitError(
        `Rate limit exceeded: ${record.count}/${limit} requests`
      )
    }

    return true
  }

  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
  }
}

export const rateLimiter = new RateLimiter()
