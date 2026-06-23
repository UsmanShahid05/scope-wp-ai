/**
 * ScopeWP AI - Hero Template Builder
 * 
 * Generates PHP template for Hero component
 * Creates template-parts/hero.php with ACF integration
 */

import { BaseBuilder } from '../../builders/BaseBuilder'
import {
  BuilderResult,
  BuilderContext,
  ComponentDefinition,
  ACFFieldDefinition,
} from '../../builders/types'

/**
 * Hero Template Builder
 * Generates PHP template with ACF field integration
 */
export class HeroTemplateBuilder extends BaseBuilder {
  constructor(component: ComponentDefinition, context: BuilderContext) {
    super(component, context)
  }

  /**
   * Build PHP template
   */
  async build(): Promise<BuilderResult> {
    this.context.logger.debug('[HeroTemplateBuilder] Starting template generation', {
      componentId: this.component.id,
    })

    try {
      // Get template path from component config
      const templatePath = this.component.wordpress.templateFile

      if (!templatePath || typeof templatePath !== 'string') {
        this.addError(
          'TEMPLATE_PATH_MISSING',
          'Component missing or invalid templateFile path',
          'templateFile'
        )
        return this.buildResult()
      }

      // Get ACF fields from component
      const fields = this.component.wordpress.acfFieldGroup.fields

      // Generate PHP template content
      const phpContent = this.generateTemplate(fields)

      // Add file
      this.addFile(templatePath, phpContent, 'php')

      this.context.logger.debug('[HeroTemplateBuilder] Template generation complete', {
        path: templatePath,
        fields: fields.length,
      })
    } catch (error) {
      this.addError(
        'TEMPLATE_GENERATION_FAILED',
        error instanceof Error ? error.message : String(error),
        undefined,
        'Check component configuration'
      )
    }

    return this.buildResult()
  }

  /**
   * Generate PHP template content
   */
  private generateTemplate(fields: ACFFieldDefinition[]): string {
    let content = this.generateHeader()

    content += this.generateFieldRetrieval(fields)
    content += this.generateHTMLStructure(fields)

    return content
  }

  /**
   * Generate file header with PHP opening tag
   */
  private generateHeader(): string {
    const utils = this.context.utils

    let header = utils.file.headerComment(
      'Hero Section Template',
      'Displays a full-width hero section with headline, subheading, background image, and CTA button'
    )

    header += utils.php.openTag()
    header += '\n'

    return header
  }

  /**
   * Generate field retrieval section
   * Retrieves all ACF fields and prepares them for use
   */
  private generateFieldRetrieval(fields: ACFFieldDefinition[]): string {
    let section = '// Get Hero fields\n'

    for (const field of fields) {
      section += `$hero_${field.name} = get_field( '${field.name}' );\n`
    }

    section += '\n'

    // Add field defaults and preprocessing
    section += '// Set defaults\n'
    section += `if ( ! $hero_text_color ) {
    $hero_text_color = '#ffffff';
}\n\n`

    // Build inline styles
    section += '// Build inline styles\n'
    section += `$hero_bg_style = '';\n`
    section += `if ( $hero_background_image ) {
    $hero_bg_style = 'background-image: url(' . esc_url( $hero_background_image ) . ');';
}\n`
    section += '?>\n\n'

    return section
  }

  /**
   * Generate HTML structure
   * Creates the template markup with proper escaping
   */
  private generateHTMLStructure(fields: ACFFieldDefinition[]): string {
    let html = `<section class="hero-landing" style="color: <?php echo esc_attr( $hero_text_color ); ?>; <?php echo esc_attr( $hero_bg_style ); ?>">\n`
    html += `  <div class="hero-content">\n`

    // Headline field
    const headlineField = fields.find(f => f.name === 'headline')
    if (headlineField) {
      html += `    <?php if ( $hero_headline ) : ?>\n`
      html += `      <h1 class="hero-headline"><?php echo wp_kses_post( $hero_headline ); ?></h1>\n`
      html += `    <?php endif; ?>\n`
      html += '\n'
    }

    // Subheading field
    const subheadingField = fields.find(f => f.name === 'subheading')
    if (subheadingField) {
      html += `    <?php if ( $hero_subheading ) : ?>\n`
      html += `      <p class="hero-subheading"><?php echo wp_kses_post( $hero_subheading ); ?></p>\n`
      html += `    <?php endif; ?>\n`
      html += '\n'
    }

    // CTA button (requires both text and URL)
    const ctaTextField = fields.find(f => f.name === 'cta_text')
    const ctaUrlField = fields.find(f => f.name === 'cta_url')
    if (ctaTextField && ctaUrlField) {
      html += `    <?php if ( $hero_cta_text && $hero_cta_url ) : ?>\n`
      html += `      <a href="<?php echo esc_url( $hero_cta_url ); ?>" class="hero-cta-button">\n`
      html += `        <?php echo esc_html( $hero_cta_text ); ?>\n`
      html += `      </a>\n`
      html += `    <?php endif; ?>\n`
    }

    html += `  </div>\n`
    html += `</section>\n`

    return html
  }
}