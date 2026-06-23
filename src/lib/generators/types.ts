/**
 * ScopeWP AI Generator Framework - Type Definitions
 * 
 * Complete type system for the generator framework
 * All generators must use these types
 */

import { Blueprint, ComponentLibrary, DesignSystem } from '@/types/blueprint'

// ============================================================================
// GENERATION CONTEXT
// ============================================================================

/**
 * Context passed to every generator
 * Contains Blueprint, utilities, logging, caching
 */
export interface GeneratorContext {
  blueprint: Blueprint
  componentLibrary: ComponentLibrary
  config: GenerationConfig
  logger: GeneratorLogger
  utils: GeneratorUtils
  cache: GenerationCache
  metadata: GenerationMetadata
  designSystem: DesignSystem
}

export interface GenerationConfig {
  theme: {
    name: string
    version: string
    namespace: string
    textdomain: string
  }
  plugin: {
    name: string
    version: string
    namespace: string
    textdomain: string
  }
  acf: {
    format: 'json' | 'php'
    location: string
  }
  performance: {
    minifyCss: boolean
    minifyJs: boolean
    lazyLoadImages: boolean
  }
  debug: boolean
}

export interface GenerationMetadata {
  projectId: string
  blueprintId: string
  blueprintVersion: number
  userId: string
  requestId: string
  timestamp: string
  generatorVersion: string
}

// ============================================================================
// GENERATION RESULT
// ============================================================================

/**
 * Result returned by every generator
 * Standardized across all generators
 */
export interface GenerationResult {
  id: string
  generatorId: string
  generatorVersion: string
  status: 'success' | 'warning' | 'error'
  files: GeneratedFile[]
  errors: GenerationError[]
  warnings: GenerationWarning[]
  metadata: GenerationResultMetadata
}

export interface GeneratedFile {
  id: string
  path: string
  content: string
  type: 'php' | 'css' | 'js' | 'json' | 'text'
  size: number
  checksum: string
  handEdited: boolean
  locked: boolean
  generatorVersion: string
  dependencies: string[]
}

export interface GenerationError {
  code: string
  message: string
  field?: string
  suggestion?: string
  timestamp: string
}

export interface GenerationWarning {
  code: string
  message: string
  severity: 'low' | 'medium' | 'high'
  suggestion?: string
}

export interface GenerationResultMetadata {
  executionTimeMs: number
  filesGenerated: number
  linesOfCode: number
  checksum: string
}

// ============================================================================
// LOGGER
// ============================================================================

export interface GeneratorLogger {
  debug(message: string, data?: any): void
  info(message: string, data?: any): void
  warn(message: string, data?: any): void
  error(message: string, error?: any): void
}

export interface LogEntry {
  timestamp: string
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR'
  message: string
  data?: any
}

// ============================================================================
// CACHE
// ============================================================================

export interface GenerationCache {
  get(key: string): any
  set(key: string, value: any, ttl?: number): void
  has(key: string): boolean
  clear(): void
  getAll(): Record<string, any>
}

// ============================================================================
// UTILITIES
// ============================================================================

export interface GeneratorUtils {
  php: {
    openTag(): string
    escape(value: string, type: 'html' | 'attr' | 'js'): string
    sanitize(variable: string, type: 'text' | 'textarea' | 'url'): string
    nonceField(action: string, name?: string): string
    acfGetField(fieldName: string, postId?: string | number): string
  }
  css: {
    mediaQuery(breakpoint: string, content: string): string
    variable(name: string, value: string): string
    colorUtilities(colorName: string, hex: string): string
  }
  js: {
    addEventListener(selector: string, event: string, callback: string): string
    ajaxCall(action: string, data?: string): string
  }
  file: {
    normalizePath(path: string): string
    getExtension(path: string): string
    headerComment(title: string, description: string): string
  }
  naming: {
    toSnakeCase(str: string): string
    toCamelCase(str: string): string
    toPascalCase(str: string): string
    toKebabCase(str: string): string
    wpPrefix(namespace: string, name: string): string
  }
  acf: {
    fieldConfig(name: string, type: string, label: string, options?: any): any
    location(objectType: string, condition: string, operator?: string): any
  }
  validation: {
    fieldExists(blueprint: any, path: string): boolean
    getFieldValue(blueprint: any, path: string, defaultValue?: any): any
  }
}

// ============================================================================
// PIPELINE
// ============================================================================

export interface PipelineResult {
  status: 'success' | 'warning' | 'error'
  results: GenerationResult[]
  files: GeneratedFile[]
  metadata: PipelineMetadata
}

export interface PipelineMetadata {
  executionTimeMs: number
  generatorsRun: number
  totalFiles: number
  successCount: number
  errorCount: number
  warningCount: number
}

// ============================================================================
// FILE CONFLICT STRATEGY
// ============================================================================

export enum FileConflictStrategy {
  ERROR = 'error',
  SKIP = 'skip',
  OVERWRITE = 'overwrite',
  MERGE = 'merge',
}

// ============================================================================
// GENERATOR INTERFACE
// ============================================================================

export interface IGenerator {
  id: string
  version: string
  description: string
  generate(context: GeneratorContext): Promise<GenerationResult>
}