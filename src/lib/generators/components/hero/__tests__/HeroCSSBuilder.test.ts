/**
 * ScopeWP AI - Hero CSS Builder Tests
 * 
 * Tests for CSS generation and design token integration
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { HeroCSSBuilder } from '../HeroCSSBuilder'
import {
  BuilderContext,
  ComponentDefinition,
  ACFFieldGroupDefinition,
} from '../../../builders/types'
import { createMockContext } from '../../../__tests__/mocks/createMockContext'

describe('HeroCSSBuilder', () => {
  let context: BuilderContext
  let builder: HeroCSSBuilder

  beforeEach(() => {
    const mockGeneratorContext = createMockContext()

    // Create Hero component definition
    const heroComponent: ComponentDefinition = {
      id: 'comp_hero_landing',
      name: 'Hero - Landing',
      type: 'hero',
      category: 'section',
      description: 'Full-width hero section',
      wordpress: {
        acfFieldGroup: {
          id: 'fg_hero_landing',
          title: 'Hero - Landing',
          location: 'page == home',
          position: 'normal',
          style: 'default',
          labelPlacement: 'top',
          instructionPlacement: 'label',
          fields: [],
          confidence: 0.95,
          editability: { editable: true, editableFields: [] },
        } as ACFFieldGroupDefinition,
        templateFile: 'template-parts/hero.php',
        cptName: '',
        cptQuery: {},
      },
      generation: {
        cssFile: 'assets/css/components/hero.css',
        jsFile: '',
        generateACF: true,
        generateTemplate: true,
        generateCSS: true,
        generateJS: false,
        generateValidation: true,
        strategies: {},
      },
    }

    // Create BuilderContext
    context = {
      component: heroComponent,
      utils: mockGeneratorContext.utils,
      logger: mockGeneratorContext.logger,
      blueprint: mockGeneratorContext.blueprint,
      designSystem: {
        colors: {},
        spacing: {},
        typography: {},
        },
    }

    builder = new HeroCSSBuilder(heroComponent, context)
  })

  describe('initialization', () => {
    it('should extend BaseBuilder', () => {
      expect(builder).toHaveProperty('build')
      expect(typeof builder.build).toBe('function')
    })
  })

  describe('CSS generation', () => {
    it('should generate CSS file', async () => {
      const result = await builder.build()

      expect(result.files.length).toBe(1)
      const cssFile = result.files[0]
      expect(cssFile?.path).toBe('assets/css/components/hero.css')
      expect(cssFile?.type).toBe('css')
    })

    it('should generate valid CSS with no syntax errors', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      // Check for balanced braces
      const openBraces = (content.match(/{/g) || []).length
      const closeBraces = (content.match(/}/g) || []).length
      expect(openBraces).toBe(closeBraces)
    })

    it('should include hero component classes', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('.hero-landing')
      expect(content).toContain('.hero-content')
      expect(content).toContain('.hero-headline')
      expect(content).toContain('.hero-subheading')
      expect(content).toContain('.hero-cta-button')
    })

    it('should include responsive media queries', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('@media (max-width: 768px)')
      expect(content).toContain('@media (max-width: 480px)')
    })

    it('should include design token CSS variables', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('var(--spacing-')
      expect(content).toContain('var(--font-size-')
      expect(content).toContain('var(--color-primary')
      expect(content).toContain('var(--border-radius-')
    })

    it('should include button hover state', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('.hero-cta-button:hover')
      expect(content).toContain('.hero-cta-button:active')
      expect(content).toContain('.hero-cta-button:focus')
    })

    it('should include accessibility styles', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('prefers-reduced-motion')
    })

    it('should include print styles', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      const content = cssFile?.content || ''

      expect(content).toContain('@media print')
    })

    it('should have no errors', async () => {
      const result = await builder.build()

      expect(result.errors.length).toBe(0)
    })
  })

  describe('file integrity', () => {
    it('should have valid checksum', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      expect(cssFile?.checksum).toBeDefined()
      expect(cssFile?.checksum).toMatch(/^[a-f0-9]{64}$/)
    })

    it('should track file size correctly', async () => {
      const result = await builder.build()

      const cssFile = result.files[0]
      expect(cssFile?.size).toBe(cssFile?.content.length)
      expect(cssFile?.size).toBeGreaterThan(100)
    })
  })

  describe('warnings', () => {
    it('should warn if CSS path missing', async () => {
      context.component.generation.cssFile = ''

      const result = await builder.build()

      expect(result.warnings.length).toBeGreaterThan(0)
    })
  })
})