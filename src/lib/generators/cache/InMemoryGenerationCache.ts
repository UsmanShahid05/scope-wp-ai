/**
 * ScopeWP AI - In-Memory Generation Cache
 * 
 * Simple in-memory cache for generator results
 * Suitable for MVP phase
 */

import { GenerationCache } from '../types'

interface CacheEntry {
  value: any
  expiresAt?: number
}

/**
 * In-memory cache implementation
 * Stores generator results and shared data
 */
export class InMemoryGenerationCache implements GenerationCache {
  private cache: Map<string, CacheEntry> = new Map()
  private cleanupInterval: NodeJS.Timer | null = null

  constructor() {
    // Start cleanup interval (every 60 seconds)
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000)
  }

  /**
   * Get value from cache
   */
  get(key: string): any {
    const entry = this.cache.get(key)

    if (!entry) {
      return undefined
    }

    // Check if expired
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.cache.delete(key)
      return undefined
    }

    return entry.value
  }

  /**
   * Set value in cache
   */
  set(key: string, value: any, ttl?: number): void {
    const entry: CacheEntry = {
      value,
      expiresAt: ttl ? Date.now() + ttl * 1000 : undefined,
    }

    this.cache.set(key, entry)
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    const entry = this.cache.get(key)

    if (!entry) {
      return false
    }

    // Check if expired
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Get all cached values
   */
  getAll(): Record<string, any> {
    const result: Record<string, any> = {}

    for (const [key, entry] of this.cache.entries()) {
      // Skip expired entries
      if (entry.expiresAt && entry.expiresAt < Date.now()) {
        this.cache.delete(key)
        continue
      }

      result[key] = entry.value
    }

    return result
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now()

    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt && entry.expiresAt < now) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Get cache size
   */
  getSize(): number {
    return this.cache.size
  }

  /**
   * Destroy cache and cleanup
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval as NodeJS.Timeout)
      this.cleanupInterval = null
    }
    this.cache.clear()
  }
}