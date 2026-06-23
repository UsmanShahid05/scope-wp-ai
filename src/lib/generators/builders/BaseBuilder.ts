/**
 * ScopeWP AI - Base Builder
 * 
 * Abstract base class for all component builders
 * Provides common infrastructure: file management, error handling, validation
 */

import { createHash } from 'crypto'
import {
  IBuilder,
  BuilderResult,
  BuilderContext,
  ComponentDefinition,
} from './types'
import { GeneratedFile, GenerationError, GenerationWarning } from '../types'

/**
 * Base Builder
 * Abstract class that all builders must extend
 * Handles common concerns: files, errors, warnings, checksums
 */
export abstract class BaseBuilder implements IBuilder {
  protected component: ComponentDefinition
  protected context: BuilderContext
  protected files: GeneratedFile[] = []
  protected errors: GenerationError[] = []
  protected warnings: GenerationWarning[] = []

  constructor(component: ComponentDefinition, context: BuilderContext) {
    this.component = component
    this.context = context
  }

  /**
   * Build method - must be implemented by subclasses
   */
  abstract build(): Promise<BuilderResult>

  /**
   * Add file to generation result
   * Called by subclasses to generate files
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
    const file: GeneratedFile = {
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      path,
      content,
      type,
      size: content.length,
      checksum: this.calculateChecksum(content),
      handEdited: options?.handEdited ?? false,
      locked: options?.locked ?? false,
      generatorVersion: '1.0.0',
      dependencies: options?.dependencies ?? [],
    }

    this.files.push(file)

    this.context.logger.debug(`[${this.constructor.name}] File added: ${path}`, {
      size: file.size,
      type: file.type,
      checksum: file.checksum,
    })
  }

  /**
   * Add error to result
   */
  protected addError(
    code: string,
    message: string,
    field?: string,
    suggestion?: string
  ): void {
    const error: GenerationError = {
      code,
      message,
      field,
      suggestion,
      timestamp: new Date().toISOString(),
    }

    this.errors.push(error)

    this.context.logger.error(`[${this.constructor.name}] Error: ${code}`, {
      message,
      field,
      suggestion,
    })
  }

  /**
   * Add warning to result
   */
  protected addWarning(
    code: string,
    message: string,
    severity: 'low' | 'medium' | 'high' = 'medium',
    suggestion?: string
  ): void {
    const warning: GenerationWarning = {
      code,
      message,
      severity,
      suggestion,
    }

    this.warnings.push(warning)

    this.context.logger.warn(`[${this.constructor.name}] Warning: ${code}`, {
      message,
      severity,
      suggestion,
    })
  }

  /**
   * Calculate SHA-256 checksum using Node crypto
   */
  protected calculateChecksum(content: string): string {
    return createHash('sha256').update(content, 'utf-8').digest('hex')
  }

  /**
   * Build final result
   * Called by subclasses after generation complete
   */
  protected buildResult(): BuilderResult {
    return {
      files: this.files,
      errors: this.errors,
      warnings: this.warnings,
    }
  }
}