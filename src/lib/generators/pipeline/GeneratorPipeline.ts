/**
 * ScopeWP AI - Generator Pipeline
 * 
 * Orchestrates execution of multiple generators
 * Handles sequential/parallel execution and result aggregation
 */

import {
  GeneratorContext,
  GenerationResult,
  GeneratedFile,
  PipelineResult,
  GeneratorLogger,
} from '../types'
import { GeneratorRegistry } from '../registry/GeneratorRegistry'

/**
 * Pipeline for executing generators
 */
export class GeneratorPipeline {
  private registry: GeneratorRegistry
  private logger: GeneratorLogger
  private generators: string[] = []

  constructor(registry: GeneratorRegistry, logger: GeneratorLogger) {
    this.registry = registry
    this.logger = logger
  }

  /**
   * Add generator to pipeline by ID
   */
  addGenerator(generatorId: string): this {
    if (!this.registry.has(generatorId)) {
      this.logger.error(`Generator not found: ${generatorId}`)
      throw new Error(`Generator not found: ${generatorId}`)
    }

    this.generators.push(generatorId)
    this.logger.debug(`Generator added to pipeline: ${generatorId}`)
    return this
  }

  /**
   * Add multiple generators
   */
  addGenerators(...generatorIds: string[]): this {
    for (const id of generatorIds) {
      this.addGenerator(id)
    }
    return this
  }

  /**
   * Execute pipeline sequentially
   * Generators run one after another
   */
  async executeSequential(context: GeneratorContext): Promise<PipelineResult> {
    const startTime = Date.now()
    const results: GenerationResult[] = []
    const allFiles: Map<string, GeneratedFile> = new Map()

    this.logger.info('Pipeline started (sequential)', {
      generators: this.generators.length,
    })

    for (let i = 0; i < this.generators.length; i++) {
      const generatorId = this.generators[i]
      const generator = this.registry.getOrThrow(generatorId)

      this.logger.info(`[${i + 1}/${this.generators.length}] Executing: ${generatorId}`)

      try {
        const result = await generator.generate(context)
        results.push(result)

        // Aggregate files
        result.files.forEach(f => allFiles.set(f.path, f))

        if (result.status === 'error') {
          this.logger.warn(`Generator failed: ${generatorId}`, {
            errors: result.errors.length,
          })
        }

        this.logger.info(`Generator complete: ${generatorId}`, {
          files: result.files.length,
          duration: result.metadata.executionTimeMs,
          status: result.status,
        })
      } catch (error) {
        this.logger.error(`Generator crashed: ${generatorId}`, {
          error: error instanceof Error ? error.message : String(error),
        })

        results.push(this.createFailureResult(generatorId, error))
      }
    }

    return this.buildPipelineResult(results, allFiles, startTime)
  }

  /**
   * Execute pipeline in parallel
   * All generators run simultaneously
   */
  async executeParallel(context: GeneratorContext): Promise<PipelineResult> {
    const startTime = Date.now()

    this.logger.info('Pipeline started (parallel)', {
      generators: this.generators.length,
    })

    const promises = this.generators.map(generatorId => {
      const generator = this.registry.getOrThrow(generatorId)

      this.logger.info(`Executing: ${generatorId}`)

      return generator
        .generate(context)
        .then(result => {
          this.logger.info(`Generator complete: ${generatorId}`, {
            files: result.files.length,
            duration: result.metadata.executionTimeMs,
            status: result.status,
          })
          return result
        })
        .catch(error => {
          this.logger.error(`Generator crashed: ${generatorId}`, {
            error: error instanceof Error ? error.message : String(error),
          })
          return this.createFailureResult(generatorId, error)
        })
    })

    const results = await Promise.all(promises)

    const allFiles: Map<string, GeneratedFile> = new Map()
    results.forEach(result => {
      result.files.forEach(f => allFiles.set(f.path, f))
    })

    return this.buildPipelineResult(results, allFiles, startTime)
  }

  /**
   * Build pipeline result from individual results
   */
  private buildPipelineResult(
    results: GenerationResult[],
    allFiles: Map<string, GeneratedFile>,
    startTime: number
  ): PipelineResult {
    const successCount = results.filter(r => r.status === 'success').length
    const warningCount = results.filter(r => r.status === 'warning').length
    const errorCount = results.filter(r => r.status === 'error').length

    // Determine pipeline status: error > warning > success
    let status: 'success' | 'warning' | 'error' = 'success'
    if (errorCount > 0) {
      status = 'error'
    } else if (warningCount > 0) {
      status = 'warning'
    }

    return {
      status,
      results,
      files: Array.from(allFiles.values()),
      metadata: {
        executionTimeMs: Date.now() - startTime,
        generatorsRun: this.generators.length,
        totalFiles: allFiles.size,
        successCount,
        errorCount,
        warningCount,
      },
    }
  }

  /**
   * Create failure result for crashed generator
   */
  private createFailureResult(generatorId: string, error: any): GenerationResult {
    const message = error instanceof Error ? error.message : String(error)

    return {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      generatorId,
      generatorVersion: 'unknown',
      status: 'error',
      files: [],
      errors: [
        {
          code: 'GENERATOR_CRASHED',
          message,
          timestamp: new Date().toISOString(),
        },
      ],
      warnings: [],
      metadata: {
        executionTimeMs: 0,
        filesGenerated: 0,
        linesOfCode: 0,
        checksum: '',
      },
    }
  }

  /**
   * Reset pipeline
   */
  reset(): this {
    this.generators = []
    this.logger.debug('Pipeline reset')
    return this
  }

  /**
   * Get pipeline info
   */
  info(): {
    generatorCount: number
    generators: string[]
  } {
    return {
      generatorCount: this.generators.length,
      generators: [...this.generators],
    }
  }
}