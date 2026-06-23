/**
 * ScopeWP AI - Hero Component Validator
 * 
 * Validates inputs and outputs for Hero generator
 * Ensures component configuration and generated files meet requirements
 */

import {
  ValidationCheckResult,
  ComponentDefinition,
  ACFFieldGroupDefinition,
  GeneratedACFFieldGroup,
  ACFFieldDefinition,
} from '../../builders/types'
import { GeneratorLogger } from '../../types'

/**
 * Hero Component Validator
 * Validates component configuration and generated output
 */
export class HeroValidator {
  private logger: GeneratorLogger

  constructor(logger: GeneratorLogger) {
    this.logger = logger
  }

  /**
   * Validate component configuration
   * Ensures component has all required fields for Hero generation
   */
  validateComponentConfig(component: ComponentDefinition): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    this.logger.debug('[HeroValidator] Validating component configuration', {
      componentId: component.id,
    })

    // Check component has WordPress config
    if (!component.wordpress) {
      errors.push('Component missing wordpress configuration')
    }

    // Check component has ACF field group
    if (!component.wordpress?.acfFieldGroup) {
      errors.push('Component missing ACF field group configuration')
    } else {
      // Validate ACF field group structure
      const acfErrors = this.validateACFFieldGroup(component.wordpress.acfFieldGroup)
      errors.push(...acfErrors)
    }

    // Check component has template file
    if (!component.wordpress?.templateFile) {
      errors.push('Component missing templateFile path')
    } else if (typeof component.wordpress.templateFile !== 'string') {
      errors.push('templateFile must be a string')
    }

    // Check component has CSS file in generation config
    if (!component.generation?.cssFile) {
      warnings.push('Component missing cssFile in generation config')
    }

    // Check component has generation flags
    if (component.generation?.generateACF !== true) {
      errors.push('Component generation.generateACF must be true')
    }
    if (component.generation?.generateTemplate !== true) {
      errors.push('Component generation.generateTemplate must be true')
    }
    if (component.generation?.generateCSS !== true) {
      errors.push('Component generation.generateCSS must be true')
    }

    const result: ValidationCheckResult = {
      passed: errors.length === 0,
      errors,
      warnings,
    }

    if (!result.passed) {
      this.logger.warn('[HeroValidator] Component configuration invalid', {
        errors: errors.length,
        warnings: warnings.length,
      })
    } else {
      this.logger.debug('[HeroValidator] Component configuration valid')
    }

    return result
  }

  /**
   * Validate ACF field group structure
   */
  private validateACFFieldGroup(fieldGroup: ACFFieldGroupDefinition): string[] {
    const errors: string[] = []

    // Check required properties
    if (!fieldGroup.id || typeof fieldGroup.id !== 'string') {
      errors.push('ACF field group missing id')
    }

    if (!fieldGroup.title || typeof fieldGroup.title !== 'string') {
      errors.push('ACF field group missing title')
    }

    if (!Array.isArray(fieldGroup.fields) || fieldGroup.fields.length === 0) {
      errors.push('ACF field group must have at least one field')
    }

    if (!fieldGroup.location || typeof fieldGroup.location !== 'string') {
      errors.push('ACF field group missing location rule')
    }

    // Validate each field
    if (Array.isArray(fieldGroup.fields)) {
      fieldGroup.fields.forEach((field, index) => {
        const fieldErrors = this.validateACFField(field, index)
        errors.push(...fieldErrors)
      })
    }

    return errors
  }

  /**
   * Validate individual ACF field
   */
  private validateACFField(field: ACFFieldDefinition, index: number): string[] {
    const errors: string[] = []

    if (!field.id) {
      errors.push(`Field ${index}: missing id`)
    }

    if (!field.name) {
      errors.push(`Field ${index}: missing name`)
    }

    if (!field.type) {
      errors.push(`Field ${index}: missing type`)
    } else {
      const validTypes: string[] = [
        'text',
        'textarea',
        'email',
        'image',
        'color_picker',
        'select',
        'group',
        'repeater',
        'flexible_content',
      ]
      if (!validTypes.includes(field.type)) {
        errors.push(`Field ${index}: invalid type "${field.type}"`)
      }
    }

    if (!field.label) {
      errors.push(`Field ${index}: missing label`)
    }

    // Validate select fields have choices
    if (field.type === 'select' && (!field.choices || Object.keys(field.choices).length === 0)) {
      errors.push(`Field ${index} (${field.name}): select field missing choices`)
    }

    // Validate group fields have subfields
    if (field.type === 'group' && (!field.subFields || field.subFields.length === 0)) {
      errors.push(`Field ${index} (${field.name}): group field missing subFields`)
    }

    return errors
  }

  /**
   * Validate template path
   */
  validateTemplatePath(path: string): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    this.logger.debug('[HeroValidator] Validating template path', { path })

    if (!path || typeof path !== 'string') {
      errors.push('Template path must be a non-empty string')
      return { passed: false, errors, warnings }
    }

    // Check for invalid characters
    if (/[<>:"|?*]/.test(path)) {
      errors.push(`Template path contains invalid characters: ${path}`)
    }

    // Check for path traversal
    if (path.includes('..')) {
      errors.push(`Template path contains path traversal: ${path}`)
    }

    // Check for absolute system paths
    if (/^[A-Z]:/i.test(path) || path.match(/^\/(?:etc|var|tmp|usr|bin|sbin|dev|sys|proc|root)/)) {
      errors.push(`Template path is unsafe system path: ${path}`)
    }

    // Check that path is in safe location
    const safePatterns: RegExp[] = [
      /^template-parts\//,
      /^theme\//,
      /^plugin\//,
      /^includes\//,
      /^templates\//,
    ]

    const isAllowed = safePatterns.some(pattern => pattern.test(path))
    if (!isAllowed) {
      warnings.push(`Template path is in unexpected location: ${path}`)
    }

    return {
      passed: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Validate generated ACF JSON
   */
  validateGeneratedACFJSON(json: GeneratedACFFieldGroup): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    this.logger.debug('[HeroValidator] Validating generated ACF JSON', {
      title: json.title,
      fieldCount: json.fields?.length,
    })

    // Check required properties
    if (!json.key || !json.key.startsWith('group_')) {
      errors.push('ACF JSON must have key starting with "group_"')
    }

    if (!json.title) {
      errors.push('ACF JSON must have title')
    }

    if (!Array.isArray(json.fields) || json.fields.length === 0) {
      errors.push('ACF JSON must have at least one field')
    }

    if (!Array.isArray(json.location) || json.location.length === 0) {
      errors.push('ACF JSON must have at least one location rule')
    }

    // Validate each field in generated JSON
    if (Array.isArray(json.fields)) {
      json.fields.forEach((field, index: number) => {
        if (!field.key || !field.key.startsWith('field_')) {
          errors.push(`Field ${index}: key must start with "field_"`)
        }

        if (!field.name) {
          errors.push(`Field ${index}: missing name`)
        }

        if (!field.type) {
          errors.push(`Field ${index}: missing type`)
        }

        if (!field.label) {
          errors.push(`Field ${index}: missing label`)
        }
      })
    }

    return {
      passed: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Validate generated PHP template
   * 
   * Note: PHP validation is intentionally permissive because:
   * - Templates may include inline arrays, strings, HTML
   * - Brace/parenthesis counting is unreliable (strings, arrays, comments)
   * - We focus on structural requirements instead
   */
  validateGeneratedPHPTemplate(content: string): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    this.logger.debug('[HeroValidator] Validating generated PHP template', {
      contentLength: content.length,
    })

    // Check for PHP opening tag - REQUIRED
    if (!content.includes('<?php')) {
      errors.push('PHP template missing opening tag (<?php)')
    }

    // Check for get_field usage - REQUIRED for ACF integration
    if (!content.includes('get_field')) {
      errors.push('PHP template missing get_field() calls for ACF integration')
    }

    // Check for WordPress escaping functions - REQUIRED for security
    const escapingFunctions = ['esc_html', 'esc_attr', 'esc_url', 'wp_kses_post']
    const hasEscaping = escapingFunctions.some(func => content.includes(func))
    if (!hasEscaping) {
      errors.push('PHP template missing WordPress escaping functions (esc_html, esc_attr, esc_url, or wp_kses_post)')
    }

    // Check for required hero classes - REQUIRED for styling
    const requiredClasses = ['hero-landing', 'hero-content']
    const missingClasses = requiredClasses.filter(cls => !content.includes(`"${cls}"`))
    if (missingClasses.length > 0) {
      errors.push(`PHP template missing required CSS classes: ${missingClasses.join(', ')}`)
    }

    // Check that template is not empty
    if (content.trim().length < 100) {
      errors.push('PHP template appears to be empty or too short')
    }

    // Warn if no conditionals (optional fields should be checked)
    if (!content.includes('if (')) {
      warnings.push('PHP template has no conditional checks for optional fields')
    }

    return {
      passed: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Validate generated CSS
   */
  validateGeneratedCSS(content: string): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    this.logger.debug('[HeroValidator] Validating generated CSS', {
      contentLength: content.length,
    })

    // Check for main component class - REQUIRED
    if (!content.includes('.hero-landing')) {
      errors.push('CSS missing main component class (.hero-landing)')
    }

    // Check for responsive breakpoints - RECOMMENDED
    if (!content.includes('@media')) {
      warnings.push('CSS missing responsive media queries (@media)')
    }

    // Check for color values - RECOMMENDED
    if (!content.includes('#') && !content.includes('var(')) {
      warnings.push('CSS missing color values or design tokens')
    }

    // Check that CSS is not empty
    if (content.trim().length < 100) {
      errors.push('CSS appears to be empty or too short')
    }

    // Warn if no transitions/animations defined
    if (!content.includes('transition') && !content.includes('animation')) {
      warnings.push('CSS has no transitions or animations (consider adding hover effects)')
    }

    return {
      passed: errors.length === 0,
      errors,
      warnings,
    }
  }

  /**
   * Validate file path format
   */
  validateFilePath(path: string): ValidationCheckResult {
    const errors: string[] = []
    const warnings: string[] = []

    if (!path || typeof path !== 'string') {
      errors.push('File path must be a non-empty string')
      return { passed: false, errors, warnings }
    }

    // Check for invalid characters
    if (/[<>:"|?*]/.test(path)) {
      errors.push(`File path contains invalid characters: ${path}`)
    }

    // Check for path traversal
    if (path.includes('..')) {
      errors.push(`File path contains path traversal: ${path}`)
    }

    // Check for absolute paths
    if (/^[A-Z]:/i.test(path)) {
      errors.push(`File path is absolute Windows path: ${path}`)
    }

    // Check path doesn't start with /
    if (path.startsWith('/')) {
      errors.push(`File path should not start with /: ${path}`)
    }

    return {
      passed: errors.length === 0,
      errors,
      warnings,
    }
  }
}