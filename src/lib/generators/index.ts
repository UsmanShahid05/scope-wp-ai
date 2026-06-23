/**
 * ScopeWP AI - Generator Framework & Components
 * 
 * Central exports for all generators
 * Framework + Component exports in one place
 */

// ============================================================================
// FRAMEWORK EXPORTS
// ============================================================================

// Base classes
export { BaseGenerator } from './base/BaseGenerator'
export { BaseBuilder } from './builders/BaseBuilder'

// Registry & Pipeline
export { GeneratorRegistry } from './registry/GeneratorRegistry'
export { GeneratorPipeline } from './pipeline/GeneratorPipeline'

// Core utilities
export { GeneratorValidator } from './validation/GeneratorValidator'
export { ConsoleGeneratorLogger, LogLevel } from './logger/GeneratorLogger'
export { InMemoryGenerationCache } from './cache/InMemoryGenerationCache'
export { GeneratorUtils } from './utils/GeneratorUtils'

// ============================================================================
// TYPE EXPORTS - FRAMEWORK
// ============================================================================

export type {
  GeneratorContext,
  GenerationResult,
  GeneratedFile,
  GenerationError,
  GenerationWarning,
  GenerationResultMetadata,
  GeneratorLogger,
  GenerationCache,
  PipelineResult,
  PipelineMetadata,
  IGenerator,
} from './types'

// ============================================================================
// TYPE EXPORTS - BUILDERS
// ============================================================================

export type {
  BuilderResult,
  IBuilder,
  ACFFieldGroupDefinition,
  ACFFieldDefinition,
  ACFFieldType,
  ACFFieldTypeConfig,
  GeneratedACFField,
  GeneratedACFFieldGroup,
  ACFLocationRule,
  TemplateDefinition,
  TemplateSection,
  TemplateContext,
  CSSDefinition,
  CSSClass,
  CSSPseudo,
  MediaQuery,
  CSSVariable,
  DesignTokenReference,
  ComponentWordPressConfig,
  ComponentGenerationConfig,
  ComponentDefinition,
  BuilderContext,
  BuilderUtils,
  DesignSystemConfig,
  ValidationRule,
  ValidationCheckResult,
} from './builders/types'

// ============================================================================
// COMPONENT EXPORTS - HERO
// ============================================================================

export { HeroGenerator } from './components/hero'
export { HeroACFBuilder } from './components/hero'
export { HeroTemplateBuilder } from './components/hero'
export { HeroCSSBuilder } from './components/hero'
export { HeroJSBuilder } from './components/hero'
export { HeroValidator } from './components/hero'

// ============================================================================
// FACTORY FUNCTION
// ============================================================================

/**
 * Create and initialize a complete generator setup
 * 
 * Returns:
 * - logger: ConsoleGeneratorLogger instance
 * - registry: GeneratorRegistry with all generators registered
 * - pipeline: GeneratorPipeline for executing generators
 * 
 * Example:
 * const { logger, registry, pipeline } = createGeneratorSetup()
 * pipeline.addGenerator('gen_component_hero')
 * const result = await pipeline.executeSequential(context)
 */
export function createGeneratorSetup() {
  const logger = new ConsoleGeneratorLogger()
  const registry = new GeneratorRegistry(logger)
  const pipeline = new GeneratorPipeline(registry, logger)

  // Register all available generators
  registry.register(new HeroGenerator())

  // Future generators will be registered here:
  // registry.register(new ServicesGenerator())
  // registry.register(new TestimonialsGenerator())
  // registry.register(new CTAGenerator())
  // registry.register(new ContactFormGenerator())

  return {
    logger,
    registry,
    pipeline,
  }
}