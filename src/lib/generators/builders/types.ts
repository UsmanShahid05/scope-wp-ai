/**
 * ScopeWP AI - Builder Types & Interfaces
 * 
 * Shared type definitions for all builders
 * Used by HeroGenerator, future generators, and shared builders
 */

import { GeneratedFile, GenerationError, GenerationWarning, GeneratorLogger } from '../types'
import { Blueprint, LibraryComponent } from '@/types/blueprint'

/**
 * Result returned by any builder
 * Standardized across all builders
 */
export interface BuilderResult {
  files: GeneratedFile[]
  errors: GenerationError[]
  warnings: GenerationWarning[]
}

/**
 * IBuilder interface - all builders must implement this
 * Builders extend BaseBuilder which implements this interface
 */
export interface IBuilder {
  build(): Promise<BuilderResult>
}

// ============================================================================
// ACF FIELD GROUP DEFINITIONS
// ============================================================================

/**
 * ACF Field Group Definition
 * Defines structure for ACF field groups in components
 */
export interface ACFFieldGroupDefinition {
  id: string
  title: string
  fields: ACFFieldDefinition[]
  location: string
  position: 'normal' | 'side' | 'acf_after_title'
  style: 'default' | 'seamless'
  labelPlacement: 'top' | 'left'
  instructionPlacement: 'label' | 'field'
  confidence: number
  editability: {
    editable: boolean
    editableFields: string[]
  }
}

/**
 * ACF Field Definition
 * Defines individual fields in a field group
 */
export interface ACFFieldDefinition {
  id: string
  name: string
  type: ACFFieldType
  label: string
  instructions?: string
  required?: boolean
  default?: string | number | boolean
  example?: string
  placeholder?: string
  maxLength?: number
  choices?: Record<string, string>
  subFields?: ACFFieldDefinition[]
  layout?: 'block' | 'table' | 'row'
  buttonLabel?: string
  generationHint?: string
}

/**
 * Supported ACF field types
 */
export type ACFFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'image'
  | 'color_picker'
  | 'select'
  | 'group'
  | 'repeater'
  | 'flexible_content'

/**
 * ACF Field Type Configuration
 * Type-specific properties for each field type
 */
export interface ACFFieldTypeConfig {
  text?: {
    placeholder?: string
    prepend?: string
    append?: string
    maxlength?: string
    readonly?: 0 | 1
    disabled?: 0 | 1
  }
  textarea?: {
    rows?: number
    placeholder?: string
    new_lines?: 'wpautop' | 'br' | ''
    maxlength?: string
    readonly?: 0 | 1
    disabled?: 0 | 1
  }
  image?: {
    return_format?: 'url' | 'array' | 'id'
    preview_size?: string
    library?: 'all' | 'uploadedTo'
    min_width?: string
    min_height?: string
    min_size?: string
    max_width?: string
    max_height?: string
    max_size?: string
    mime_types?: string
  }
  color_picker?: {
    enable_opacity?: 0 | 1
    return_format?: 'string' | 'array'
  }
  select?: {
    choices?: Record<string, string>
    default_value?: string
    allow_null?: 0 | 1
    multiple?: 0 | 1
    ui?: 0 | 1
    ajax?: 0 | 1
    placeholder?: string
    disabled?: 0 | 1
    readonly?: 0 | 1
  }
  group?: {
    sub_fields?: GeneratedACFField[]
    layout?: 'block' | 'table' | 'row'
    button_label?: string
  }
}

/**
 * Generated ACF field (from template)
 */
export interface GeneratedACFField {
  key: string
  name: string
  label: string
  type: ACFFieldType
  instructions: string
  required: 0 | 1
  conditional_logic: 0 | unknown
  wrapper: {
    width: string
    class: string
    id: string
  }
  default_value: string | number | boolean
  // Type-specific properties merged at runtime
  [key: string]: string | number | boolean | 0 | 1 | unknown | GeneratedACFField[] | Record<string, unknown>
}

/**
 * Generated ACF field group (complete JSON)
 */
export interface GeneratedACFFieldGroup {
  key: string
  title: string
  fields: GeneratedACFField[]
  location: ACFLocationRule[][]
  menu_order: number
  position: string
  style: string
  label_placement: string
  instruction_placement: string
  hide_on_screen: string[]
  active: boolean
  description: string
}

/**
 * ACF Location Rule
 */
export interface ACFLocationRule {
  param: string
  operator: string
  value: string | number | boolean
}

// ============================================================================
// TEMPLATE DEFINITIONS
// ============================================================================

/**
 * Template Definition
 * Defines how to generate PHP template
 */
export interface TemplateDefinition {
  path: string
  headerTitle: string
  headerDescription: string
  sections: TemplateSection[]
}

/**
 * Template Section
 * Part of a template (e.g., "get fields", "render HTML")
 */
export interface TemplateSection {
  name: string
  content: string
  description?: string
}

/**
 * Template Context
 * Information passed to template builders
 */
export interface TemplateContext {
  componentName: string
  componentId: string
  fields: ACFFieldDefinition[]
  classes: string[]
  escapingStrategy: 'wp_kses_post' | 'esc_html' | 'esc_attr'
}

// ============================================================================
// CSS DEFINITIONS
// ============================================================================

/**
 * CSS Definition
 * Defines component styling
 */
export interface CSSDefinition {
  classes: CSSClass[]
  mediaQueries: MediaQuery[]
  variables?: CSSVariable[]
}

/**
 * CSS Class
 * Single CSS class definition
 */
export interface CSSClass {
  name: string
  properties: Record<string, string>
  pseudo?: string[] // ['hover', 'active', 'before']
}

/**
 * Pseudo-element CSS
 */
export interface CSSPseudo {
  selector: string
  properties: Record<string, string>
}

/**
 * Media Query
 * Responsive breakpoint
 */
export interface MediaQuery {
  breakpoint: string
  classes: CSSClass[]
}

/**
 * CSS Variable
 * CSS custom property (for design tokens)
 */
export interface CSSVariable {
  name: string
  value: string
  description?: string
}

/**
 * Design Token Reference
 * Reference to design system token in CSS
 */
export interface DesignTokenReference {
  category: 'color' | 'spacing' | 'typography' | 'breakpoint'
  token: string
  fallback: string
}

// ============================================================================
// COMPONENT DEFINITIONS
// ============================================================================

/**
 * WordPress Configuration for Component
 * Used by generators to understand component setup
 */
export interface ComponentWordPressConfig {
  acfFieldGroup: ACFFieldGroupDefinition
  templateFile: string
  cptName: string
  cptQuery?: Record<string, string | number | boolean>
}

/**
 * Component Generation Configuration
 */
export interface ComponentGenerationConfig {
  cssFile: string
  jsFile: string
  generateACF: boolean
  generateTemplate: boolean
  generateCSS: boolean
  generateJS: boolean
  generateValidation: boolean
  strategies: Record<string, string | number | boolean>
}

/**
 * Component Definition
 * Full component metadata
 */
export interface ComponentDefinition {
  id: string
  name: string
  type: string
  category: string
  description: string
  wordpress: ComponentWordPressConfig
  generation: ComponentGenerationConfig
}

// ============================================================================
// BUILDER CONTEXT
// ============================================================================

/**
 * Utilities interface for builders
 */
export interface BuilderUtils {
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
    fieldConfig(name: string, type: string, label: string, options?: unknown): unknown
    location(objectType: string, condition: string, operator?: string): unknown
  }
  validation: {
    fieldExists(blueprint: unknown, path: string): boolean
    getFieldValue(blueprint: unknown, path: string, defaultValue?: unknown): unknown
  }
}

/**
 * Design System from Blueprint
 */
export interface DesignSystemConfig {
  colors: Record<string, { hex?: string; rgb?: string; name?: string }>
  spacing: {
    scale?: string[]
    commonPatterns?: Record<string, string>
  }
  typography: {
    fontFamilies?: Record<string, string>
    scales?: Record<string, unknown>
  }
  breakpoints?: Record<string, string>
  shadows?: Record<string, string>
  borderRadius?: Record<string, string>
}

/**
 * Context passed to each builder
 * Contains everything builder needs to generate output
 */
export interface BuilderContext {
  component: ComponentDefinition
  utils: BuilderUtils
  logger: GeneratorLogger
  blueprint: Blueprint
  designSystem: DesignSystemConfig
}

// ============================================================================
// VALIDATION DEFINITIONS
// ============================================================================

/**
 * Validation Rule
 * Used by validators to check inputs/outputs
 */
export interface ValidationRule {
  name: string
  check(data: unknown): boolean
  errorMessage: string
  severity: 'error' | 'warning'
}

/**
 * Validation Result
 * Result of validation check
 */
export interface ValidationCheckResult {
  passed: boolean
  errors: string[]
  warnings: string[]
}