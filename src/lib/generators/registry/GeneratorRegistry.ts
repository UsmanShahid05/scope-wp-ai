/**
 * ScopeWP AI - Generator Registry
 * 
 * Central registry for all generators
 * Manages registration, discovery, and lookup
 */

import { IGenerator, GeneratorLogger } from '../types'

/**
 * Registry for managing all generators
 */
export class GeneratorRegistry {
  private generators: Map<string, IGenerator> = new Map()
  private logger: GeneratorLogger

  constructor(logger: GeneratorLogger) {
    this.logger = logger
  }

  /**
   * Register a generator
   */
  register(generator: IGenerator): void {
    const id = generator.id

    if (this.generators.has(id)) {
      this.logger.error(`Generator ${id} already registered`)
      throw new Error(`Generator ${id} already registered`)
    }

    this.generators.set(id, generator)
    this.logger.info(`Generator registered: ${id} (v${generator.version})`)
  }

  /**
   * Register multiple generators
   */
  registerMultiple(generators: IGenerator[]): void {
    for (const generator of generators) {
      this.register(generator)
    }
  }

  /**
   * Get generator by ID
   */
  get(id: string): IGenerator | undefined {
    return this.generators.get(id)
  }

  /**
   * Get generator by ID or throw error
   */
  getOrThrow(id: string): IGenerator {
    const generator = this.generators.get(id)

    if (!generator) {
      this.logger.error(`Generator not found: ${id}`)
      throw new Error(`Generator not found: ${id}`)
    }

    return generator
  }

  /**
   * Get all registered generators
   */
  getAll(): IGenerator[] {
    return Array.from(this.generators.values())
  }

  /**
   * Get generators by category
   * Categories are derived from generator ID pattern: "gen_category_name"
   */
  getByCategory(category: string): IGenerator[] {
    const prefix = `gen_${category}_`
    return this.getAll().filter(g => g.id.startsWith(prefix))
  }

  /**
   * Check if generator exists
   */
  has(id: string): boolean {
    return this.generators.has(id)
  }

  /**
   * Unregister a generator
   */
  unregister(id: string): boolean {
    const result = this.generators.delete(id)
    if (result) {
      this.logger.info(`Generator unregistered: ${id}`)
    }
    return result
  }

  /**
   * Get registry info
   */
  info(): {
    totalGenerators: number
    generators: Array<{ id: string; version: string; description: string }>
  } {
    return {
      totalGenerators: this.generators.size,
      generators: this.getAll().map(g => ({
        id: g.id,
        version: g.version,
        description: g.description,
      })),
    }
  }

  /**
   * Clear all generators
   */
  clear(): void {
    this.generators.clear()
    this.logger.info('Registry cleared')
  }

  /**
   * Get generator IDs
   */
  getIds(): string[] {
    return Array.from(this.generators.keys())
  }

  /**
   * Get generator count
   */
  getCount(): number {
    return this.generators.size
  }
}