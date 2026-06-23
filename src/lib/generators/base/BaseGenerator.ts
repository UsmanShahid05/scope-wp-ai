/**
 * ScopeWP AI - Base Generator
 *
 * Abstract base class for all generators
 * Every generator must extend this class
 */

import { createHash } from 'crypto'
import {
  GeneratorContext,
  GenerationResult,
  GeneratedFile,
  GenerationError,
  GenerationWarning,
  IGenerator,
} from '../types'
import { GeneratorValidator } from '../validation/GeneratorValidator'

export abstract class BaseGenerator implements IGenerator {
  readonly id: string
  readonly version: string
  readonly description: string

  protected context: GeneratorContext | null = null
  protected validator: GeneratorValidator | null = null
  protected files: Map<string, GeneratedFile> = new Map()
  protected errors: GenerationError[] = []
  protected warnings: GenerationWarning[] = []

  constructor(id: string, version: string, description: string) {
    this.id = id
    this.version = version
    this.description = description
  }

  /**
   * Entry point for generation
   * Handles complete lifecycle: validate → execute → validate output
   */
  async generate(context: GeneratorContext): Promise<GenerationResult> {
    const startTime = Date.now()

    try {
      this.context = context
      this.validator = new GeneratorValidator(context.logger)

      context.logger.info(`[${this.id}] Starting generation`, {
        blueprintId: context.metadata.blueprintId,
        version: this.version,
      })

      // Phase 1: Validate input
      await this.validateInput()

      // Phase 2: Execute generation
      await this.execute()

      // Phase 3: Validate output
      await this.validateOutput()

      // Phase 4: Build and return result
      const result = this.buildResult(startTime)

      context.logger.info(`[${this.id}] Generation complete`, {
        filesGenerated: result.files.length,
        duration: result.metadata.executionTimeMs,
        status: result.status,
      })

      return result
    } catch (error) {
      return this.handleError(error, startTime)
    }
  }

  /**
   * Validate input Blueprint
   * Override in subclasses for generator-specific validation
   */
  protected async validateInput(): Promise<void> {
    if (!this.context) {
      throw new Error('Context is required')
    }

    // Check Blueprint exists
    if (!this.context.blueprint) {
      throw new Error('Blueprint is required')
    }

    // Validate Blueprint is valid
    if (!this.context.blueprint.validation?.isValid) {
      throw new Error('Blueprint is invalid')
    }

    this.context.logger.debug(`[${this.id}] Input validation passed`)
  }

  /**
   * Execute generation logic
   * MUST be implemented by subclasses
   */
  protected abstract execute(): Promise<void>

  /**
   * Validate generated output
   * Override in subclasses for generator-specific validation
   */
  protected async validateOutput(): Promise<void> {
    if (!this.context) {
      throw new Error('Context is required')
    }

    if (this.files.size === 0) {
      this.addWarning(
        'NO_FILES_GENERATED',
        'Generator produced no output files',
        'high',
        'Ensure execute() method adds files using addFile()'
      )
    }

    // Validate all files
    const filesArray = Array.from(this.files.values())
    for (const file of filesArray) {
      if (!this.validator?.validateFile(file)) {
        this.addWarning(
          `INVALID_${file.type.toUpperCase()}`,
          `File ${file.path} failed validation`,
          'medium'
        )
      }
    }

    // Check for duplicates
    if (!this.validator?.checkDuplicates(filesArray)) {
      this.addWarning(
        'DUPLICATE_FILES',
        'Generator produced duplicate file paths',
        'high'
      )
    }

    this.context.logger.debug(`[${this.id}] Output validation complete`, {
      filesGenerated: this.files.size,
      errors: this.errors.length,
      warnings: this.warnings.length,
    })
  }

  /**
   * Add file to generation result
   * Called by execute() to generate files
   */
  protected addFile(
    path: string,
    content: string,
    type: 'php' | 'css' | 'js' | 'json' | 'text',
    options?: {
      handEdited?: boolean
      locked?: boolean
      dependencies?: string[]
    }
  ): void {
    if (!this.context) {
      throw new Error('Context is required')
    }

    // Validate path
    if (!this.validator?.validateFilePath(path)) {
      throw new Error(`Invalid file path: ${path}`)
    }

    const file: GeneratedFile = {
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      path,
      content,
      type,
      size: content.length,
      checksum: this.calculateChecksum(content),
      handEdited: options?.handEdited ?? false,
      locked: options?.locked ?? false,
      generatorVersion: this.version,
      dependencies: options?.dependencies ?? [],
    }

    this.files.set(path, file)

    this.context.logger.debug(`[${this.id}] File added: ${path}`, {
      size: file.size,
      type: file.type,
      checksum: file.checksum,
    })
  }

  /**
   * Add multiple files to generation result
   * Called by generators to aggregate builder results
   * ← NEW METHOD ADDED (Step 3 fix)
   */
  protected addFiles(files: GeneratedFile[]): void {
    files.forEach(file => {
      this.files.set(file.path, file)
    })
  }

  /**
   * Add error to generation result
   */
  protected addError(
    code: string,
    message: string,
    field?: string,
    suggestion?: string
  ): void {
    if (!this.context) {
      throw new Error('Context is required')
    }

    const error: GenerationError = {
      code,
      message,
      field,
      suggestion,
      timestamp: new Date().toISOString(),
    }

    this.errors.push(error)
    this.context.logger.error(`[${this.id}] Error: ${code}`, {
      message,
      field,
      suggestion,
    })
  }

  /**
   * Add warning to generation result
   */
  protected addWarning(
    code: string,
    message: string,
    severity: 'low' | 'medium' | 'high' = 'medium',
    suggestion?: string
  ): void {
    if (!this.context) {
      throw new Error('Context is required')
    }

    const warning: GenerationWarning = {
      code,
      message,
      severity,
      suggestion,
    }

    this.warnings.push(warning)
    this.context.logger.warn(`[${this.id}] Warning: ${code}`, {
      message,
      severity,
      suggestion,
    })
  }

  /**
   * Build final result object
   */
  protected buildResult(startTime: number): GenerationResult {
    const executionTimeMs = Date.now() - startTime
    const filesArray = Array.from(this.files.values())
    const totalLoc = filesArray.reduce(
      (sum, f) => sum + f.content.split('\n').length,
      0
    )

    // Determine status: error > warning > success
    let status: 'success' | 'warning' | 'error' = 'success'
    if (this.errors.length > 0) {
      status = 'error'
    } else if (this.warnings.length > 0) {
      status = 'warning'
    }

    // Calculate aggregated checksum
    const aggregatedChecksum = this.calculateChecksum(
      JSON.stringify(filesArray.map(f => f.checksum).sort())
    )

    return {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      generatorId: this.id,
      generatorVersion: this.version,
      status,
      files: filesArray,
      errors: this.errors,
      warnings: this.warnings,
      metadata: {
        executionTimeMs,
        filesGenerated: filesArray.length,
        linesOfCode: totalLoc,
        checksum: aggregatedChecksum,
      },
    }
  }

  /**
   * Handle generation errors gracefully
   */
  protected handleError(error: any, startTime: number): GenerationResult {
    const message = error instanceof Error ? error.message : String(error)
    const stack = error instanceof Error ? error.stack : undefined

    this.addError('GENERATION_ERROR', message, undefined, 'Check logs for details')

    if (this.context) {
      this.context.logger.error(`[${this.id}] Generation failed`, {
        error: message,
        stack,
      })
    }

    return {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      generatorId: this.id,
      generatorVersion: this.version,
      status: 'error',
      files: [],
      errors: this.errors,
      warnings: this.warnings,
      metadata: {
        executionTimeMs: Date.now() - startTime,
        filesGenerated: 0,
        linesOfCode: 0,
        checksum: '',
      },
    }
  }

  /**
   * Calculate SHA-256 checksum using Node crypto
   */
  protected calculateChecksum(content: string): string {
    return createHash('sha256').update(content, 'utf-8').digest('hex')
  }
}