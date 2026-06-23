/**
 * ScopeWP AI - Hero ACF Builder
 * 
 * Generates ACF field group JSON for Hero component
 * Converts component metadata into complete ACF field group structure
 */

import { BaseBuilder } from '../../builders/BaseBuilder'
import {
  BuilderResult,
  BuilderContext,
  ComponentDefinition,
  ACFFieldGroupDefinition,
  ACFFieldDefinition,
  GeneratedACFFieldGroup,
  GeneratedACFField,
  ACFLocationRule,
} from '../../builders/types'

/**
 * Hero ACF Builder
 * Generates ACF field group JSON
 */
export class HeroACFBuilder extends BaseBuilder {
  constructor(component: ComponentDefinition, context: BuilderContext) {
    super(component, context)
  }

  /**
   * Build ACF field group JSON
   */
  async build(): Promise<BuilderResult> {
    this.context.logger.debug('[HeroACFBuilder] Starting ACF generation', {
      componentId: this.component.id,
    })

    try {
      // Get ACF field group from component
      const acfFieldGroup = this.component.wordpress.acfFieldGroup

      if (!acfFieldGroup) {
        this.addError(
          'ACF_CONFIG_MISSING',
          'Hero component missing ACF field group configuration',
          'acfFieldGroup'
        )
        return this.buildResult()
      }

      // Generate ACF field group JSON
      const generatedFieldGroup = this.generateFieldGroupJSON(acfFieldGroup)

      // Create JSON file
      const fileName = this.generateFileName(acfFieldGroup.id)
      const jsonContent = JSON.stringify(generatedFieldGroup, null, 2)

      this.addFile(fileName, jsonContent, 'json')

      this.context.logger.debug('[HeroACFBuilder] ACF generation complete', {
        fileName,
        fields: acfFieldGroup.fields.length,
      })
    } catch (error) {
      this.addError(
        'ACF_GENERATION_FAILED',
        error instanceof Error ? error.message : String(error),
        undefined,
        'Check component configuration and field definitions'
      )
    }

    return this.buildResult()
  }

  /**
   * Generate ACF field group JSON structure
   */
  private generateFieldGroupJSON(
    acfFieldGroup: ACFFieldGroupDefinition
  ): GeneratedACFFieldGroup {
    const generatedFields = this.generateFields(acfFieldGroup.fields)
    const locationRules = this.buildLocationRules(acfFieldGroup.location)

    return {
      key: `group_${acfFieldGroup.id.replace('fg_', '')}`,
      title: acfFieldGroup.title,
      fields: generatedFields,
      location: locationRules,
      menu_order: 0,
      position: acfFieldGroup.position || 'normal',
      style: acfFieldGroup.style || 'default',
      label_placement: acfFieldGroup.labelPlacement || 'top',
      instruction_placement: acfFieldGroup.instructionPlacement || 'label',
      hide_on_screen: [],
      active: true,
      description: '',
    }
  }

  /**
   * Generate ACF fields from definitions
   */
  private generateFields(definitions: ACFFieldDefinition[]): GeneratedACFField[] {
    return definitions.map((definition) => this.generateField(definition))
  }

  /**
   * Generate single ACF field
   */
  private generateField(definition: ACFFieldDefinition): GeneratedACFField {
    const baseField: GeneratedACFField = {
      key: `field_${definition.id}`,
      name: definition.name,
      label: definition.label,
      type: definition.type,
      instructions: definition.instructions || '',
      required: definition.required ? 1 : 0,
      conditional_logic: 0,
      wrapper: {
        width: '',
        class: '',
        id: '',
      },
      default_value: definition.default || '',
    }

    // Merge type-specific configuration
    const typeConfig = this.getTypeSpecificConfig(definition)
    return { ...baseField, ...typeConfig }
  }

  /**
   * Get type-specific ACF configuration
   * Handles: text, textarea, image, color_picker, select, group, email
   */
  private getTypeSpecificConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    const config: Partial<GeneratedACFField> = {}

    switch (field.type) {
      case 'text':
        Object.assign(config, this.getTextFieldConfig(field))
        break
      case 'email':
        Object.assign(config, this.getEmailFieldConfig(field))
        break
      case 'textarea':
        Object.assign(config, this.getTextareaFieldConfig(field))
        break
      case 'image':
        Object.assign(config, this.getImageFieldConfig(field))
        break
      case 'color_picker':
        Object.assign(config, this.getColorPickerFieldConfig(field))
        break
      case 'select':
        Object.assign(config, this.getSelectFieldConfig(field))
        break
      case 'group':
        Object.assign(config, this.getGroupFieldConfig(field))
        break
      default:
        this.addWarning(
          'UNKNOWN_FIELD_TYPE',
          `Unknown field type: ${field.type}`,
          'medium'
        )
    }

    return config
  }

  /**
   * Text field configuration
   */
  private getTextFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    return {
      placeholder: field.placeholder || field.example || '',
      prepend: '',
      append: '',
      maxlength: field.maxLength ? String(field.maxLength) : '',
      readonly: 0,
      disabled: 0,
      default_value: field.default || '',
    }
  }

  /**
   * Email field configuration
   */
  private getEmailFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    return {
      placeholder: field.placeholder || field.example || '',
      prepend: '',
      append: '',
      readonly: 0,
      disabled: 0,
      default_value: field.default || '',
    }
  }

  /**
   * Textarea field configuration
   */
  private getTextareaFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    return {
      rows: 4,
      placeholder: field.placeholder || field.example || '',
      new_lines: 'wpautop',
      maxlength: field.maxLength ? String(field.maxLength) : '',
      readonly: 0,
      disabled: 0,
      default_value: field.default || '',
    }
  }

  /**
   * Image field configuration
   */
  private getImageFieldConfig(_field: ACFFieldDefinition): Partial<GeneratedACFField> {
    return {
      return_format: 'url',
      preview_size: 'medium',
      library: 'all',
      min_width: '',
      min_height: '',
      min_size: '',
      max_width: '',
      max_height: '',
      max_size: '',
      mime_types: '',
    }
  }

  /**
   * Color picker field configuration
   */
  private getColorPickerFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    return {
      enable_opacity: 0,
      return_format: 'string',
      default_value: field.default || '#ffffff',
    }
  }

  /**
   * Select field configuration
   */
  private getSelectFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    if (!field.choices || Object.keys(field.choices).length === 0) {
      this.addError(
        'SELECT_FIELD_NO_CHOICES',
        `Select field "${field.name}" missing choices`,
        field.name,
        'Provide choices object: { "value": "Label", ... }'
      )
      return {}
    }

    return {
      choices: field.choices,
      default_value: field.default || '',
      allow_null: 0,
      multiple: 0,
      ui: 0,
      ajax: 0,
      placeholder: field.placeholder || field.example || '',
      disabled: 0,
      readonly: 0,
    }
  }

  /**
   * Group field configuration
   */
  private getGroupFieldConfig(field: ACFFieldDefinition): Partial<GeneratedACFField> {
    if (!field.subFields || field.subFields.length === 0) {
      this.addError(
        'GROUP_FIELD_NO_SUBFIELDS',
        `Group field "${field.name}" missing subFields`,
        field.name,
        'Provide subFields array with field definitions'
      )
      return {}
    }

    const subFields = this.generateFields(field.subFields)

    return {
      sub_fields: subFields,
      layout: field.layout || 'block',
      button_label: field.buttonLabel || 'Add Row',
    }
  }

  /**
   * Build ACF location rules
   * Converts "page == home" into ACF location array format
   */
  private buildLocationRules(locationString: string): ACFLocationRule[][] {
    const parts = locationString.split(' ')
    const objectType = parts[0]?.trim() || 'page'
    const operator = parts[1]?.trim() || '=='
    const value = parts.slice(2).join(' ').trim() || 'home'

    const rule: ACFLocationRule = {
      param: objectType,
      operator: operator,
      value: value,
    }

    return [[rule]]
  }

  /**
   * Generate ACF JSON file name
   */
  private generateFileName(fieldGroupId: string): string {
    const cleanId = fieldGroupId.replace('fg_', '')
    return `acf-json/group_${cleanId}.json`
  }
}