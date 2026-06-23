/**
 * ScopeWP AI - Hero Component Generator
 * 
 * Master orchestrator for Hero component generation
 * Uses: HeroValidator, HeroACFBuilder, HeroTemplateBuilder, HeroCSSBuilder, HeroJSBuilder
 * 
 * Responsibility: Orchestration only
 * - Validate inputs
 * - Instantiate builders
 * - Call builders sequentially
 * - Aggregate results
 * - Return complete GenerationResult
 */

import { BaseGenerator } from '../../base/BaseGenerator'
import { GeneratorContext, GenerationResult } from '../../types'
import { HeroValidator } from './HeroValidator'
import { HeroACFBuilder } from './HeroACFBuilder'
import { HeroTemplateBuilder } from './HeroTemplateBuilder'
import { HeroCSSBuilder } from './HeroCSSBuilder'
import { HeroJSBuilder } from './HeroJSBuilder'
import { BuilderResult } from '../../builders/types'

/**
 * Hero Component Generator
 * 
 * Generates complete Hero component:
 * - ACF field groups (JSON)
 * - PHP template (template-parts)
 * - CSS (responsive, design tokens)
 * - JS (placeholder for Phase 3)
 * 
 * Extends BaseGenerator for lifecycle management
 */
export class HeroGenerator extends BaseGenerator {
  private validator: HeroValidator | null = null

  constructor() {
    super(
      'gen_component_hero',
      '1.0.0',
      'Generates complete Hero component (ACF, template, CSS, JS)'
    )
  }

  /**
   * Execute hero generation
   * Orchestrates all builders
   */
  protected async execute(): Promise<void> {
    if (!this.context) {
      throw new Error('Context is required')
    }

    this.validator = new HeroValidator(this.context.logger)

    // Step 1: Validate component configuration
    this.context.logger.debug('[HeroGenerator] Starting orchestration', {
      blueprintId: this.context.metadata.blueprintId,
    })

    const componentConfig = this.getHeroComponent()

    if (!componentConfig) {
      this.addError(
        'HERO_COMPONENT_NOT_FOUND',
        'Hero component not found in component library',
        'componentLibrary',
        'Ensure component-library.json contains comp_hero_landing'
      )
      return
    }

    const configValidation = this.validator.validateComponentConfig(componentConfig)
    if (!configValidation.passed) {
      configValidation.errors.forEach(err => {
        this.addError('COMPONENT_CONFIG_INVALID', err)
      })
      configValidation.warnings.forEach(warn => {
        this.addWarning('COMPONENT_CONFIG_WARNING', warn, 'medium')
      })

      if (!configValidation.passed) {
        return
      }
    }

    // Step 2: Build Hero ACF
    this.context.logger.info('[HeroGenerator] Building ACF field group')

    const acfBuilder = new HeroACFBuilder(componentConfig, {
      component: componentConfig,
      utils: this.context.utils,
      logger: this.context.logger,
      blueprint: this.context.blueprint,
      designSystem: this.context.designSystem,
    })

    const acfResult = await acfBuilder.build()
    this.aggregateResult(acfResult)

    if (acfResult.errors.length > 0) {
      this.context.logger.warn('[HeroGenerator] ACF generation had errors', {
        errors: acfResult.errors.length,
      })
    }

    // Step 3: Build Hero Template
    this.context.logger.info('[HeroGenerator] Building PHP template')

    const templateBuilder = new HeroTemplateBuilder(componentConfig, {
      component: componentConfig,
      utils: this.context.utils,
      logger: this.context.logger,
      blueprint: this.context.blueprint,
      designSystem: this.context.designSystem,
    })

    const templateResult = await templateBuilder.build()
    this.aggregateResult(templateResult)

    if (templateResult.errors.length > 0) {
      this.context.logger.warn('[HeroGenerator] Template generation had errors', {
        errors: templateResult.errors.length,
      })
    }

    // Step 4: Validate generated template
    if (templateResult.files.length > 0) {
      const templateFile = templateResult.files[0]
      const templateValidation = this.validator.validateGeneratedPHPTemplate(templateFile.content)

      if (!templateValidation.passed) {
        templateValidation.errors.forEach(err => {
          this.addWarning('TEMPLATE_VALIDATION_FAILED', err, 'high')
        })
      }

      templateValidation.warnings.forEach(warn => {
        this.addWarning('TEMPLATE_VALIDATION_WARNING', warn, 'medium')
      })
    }

    // Step 5: Build Hero CSS
    this.context.logger.info('[HeroGenerator] Building CSS')

    const cssBuilder = new HeroCSSBuilder(componentConfig, {
      component: componentConfig,
      utils: this.context.utils,
      logger: this.context.logger,
      blueprint: this.context.blueprint,
      designSystem: this.context.designSystem,
    })

    const cssResult = await cssBuilder.build()
    this.aggregateResult(cssResult)

    if (cssResult.errors.length > 0) {
      this.context.logger.warn('[HeroGenerator] CSS generation had errors', {
        errors: cssResult.errors.length,
      })
    }

    // Step 6: Validate generated CSS
    if (cssResult.files.length > 0) {
      const cssFile = cssResult.files[0]
      const cssValidation = this.validator.validateGeneratedCSS(cssFile.content)

      if (!cssValidation.passed) {
        cssValidation.errors.forEach(err => {
          this.addWarning('CSS_VALIDATION_FAILED', err, 'high')
        })
      }

      cssValidation.warnings.forEach(warn => {
        this.addWarning('CSS_VALIDATION_WARNING', warn, 'medium')
      })
    }

    // Step 7: Build Hero JS (MVP: placeholder)
    this.context.logger.info('[HeroGenerator] Building JavaScript (Phase 3 placeholder)')

    const jsBuilder = new HeroJSBuilder(componentConfig, {
      component: componentConfig,
      utils: this.context.utils,
      logger: this.context.logger,
      blueprint: this.context.blueprint,
      designSystem: this.context.designSystem,
    })

    const jsResult = await jsBuilder.build()
    this.aggregateResult(jsResult)

    if (jsResult.warnings.length > 0) {
      this.context.logger.info('[HeroGenerator] JS generation info', {
        warnings: jsResult.warnings.length,
      })
    }

    // Step 8: Validate ACF JSON
    if (acfResult.files.length > 0) {
      const acfFile = acfResult.files[0]
      try {
        const acfJson = JSON.parse(acfFile.content)
        const acfValidation = this.validator.validateGeneratedACFJSON(acfJson)

        if (!acfValidation.passed) {
          acfValidation.errors.forEach(err => {
            this.addWarning('ACF_VALIDATION_FAILED', err, 'high')
          })
        }

        acfValidation.warnings.forEach(warn => {
          this.addWarning('ACF_VALIDATION_WARNING', warn, 'medium')
        })
      } catch (error) {
        this.addWarning(
          'ACF_JSON_PARSE_ERROR',
          'Failed to parse generated ACF JSON',
          'high'
        )
      }
    }

    // Step 9: Summary
    this.context.logger.info('[HeroGenerator] Hero generation complete', {
      totalFiles: this.files.length,
      totalErrors: this.errors.length,
      totalWarnings: this.warnings.length,
    })
  }

  /**
   * Get Hero component from component library
   */
  private getHeroComponent() {
    if (!this.context) {
      return null
    }

    return this.context.componentLibrary.components['comp_hero_landing']
  }

  /**
   * Aggregate builder results into orchestrator results
   */
  private aggregateResult(result: BuilderResult): void {
    this.files.push(...result.files)
    this.errors.push(...result.errors)
    this.warnings.push(...result.warnings)
  }
}