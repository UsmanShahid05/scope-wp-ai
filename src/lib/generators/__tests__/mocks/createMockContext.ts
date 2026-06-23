/**
 * ScopeWP AI - Mock Context Factory
 * 
 * Creates mock GeneratorContext for testing
 */

import { GeneratorContext } from '../../types'
import { ConsoleGeneratorLogger } from '../../logger/GeneratorLogger'
import { InMemoryGenerationCache } from '../../cache/InMemoryGenerationCache'
import { GeneratorUtils } from '../../utils/GeneratorUtils'
import { Blueprint, ComponentLibrary } from '@/types/blueprint'

/**
 * Create minimal valid mock Blueprint for testing
 */
function createMockBlueprint(): Blueprint {
  return {
    id: 'bp_test_001',
    projectId: 'proj_test_001',
    version: 1,
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'test-user',
      editHistory: [],
      schema_version: '1.0.0',
      frozen: false,
    },
    provenance: {
      reasoning: {},
      sources: [],
    },
    site: {
      name: 'Test Site',
      domain: 'test.local',
      tagline: 'Test Website',
      description: 'A test website',
      branding: {
        logoUrl: 'assets/logo.png',
        logoAlt: 'Logo',
        faviconUrl: 'assets/favicon.ico',
        appleTouchIcon: 'assets/apple-touch-icon.png',
      },
      contact: {
        email: 'test@test.local',
        phone: '+1-555-0000',
        address: '123 Test St',
      },
      socialMedia: {},
      seo: {
        defaultMetaDescription: 'Test site',
        defaultOGImage: 'assets/og-image.png',
        focusKeywords: [],
      },
      dataSourceMetadata: {},
      editability: {
        editable: true,
        editableFields: [],
        notes: '',
      },
    },
    wordpress: {
      theme: {
        name: 'test-theme',
        version: '1.0.0',
        namespace: 'TestTheme',
        textdomain: 'test-theme',
        requiredWpVersion: '6.0',
        requiredPhpVersion: '8.1',
        supports: [],
      },
      plugin: {
        name: 'test-plugin',
        version: '1.0.0',
        namespace: 'TestPlugin',
        textdomain: 'test-plugin',
        requiredWpVersion: '6.0',
        requiredPhpVersion: '8.1',
        dependencies: [],
      },
      acf: {
        version: '6.2.0+',
        format: 'json',
        location: 'acf-json',
        fieldGroupAutoLoad: true,
      },
      permalinkStructure: '/%postname%/',
      readingSettings: {
        postsPerPage: 10,
        postsPerRss: 10,
        rssFullText: true,
      },
      otherSettings: {
        commentingEnabled: true,
        trackbacksEnabled: false,
        requireApproval: true,
        requireNameEmail: true,
      },
    },
    contentModel: {
      customPostTypes: {},
      taxonomies: {},
      acfFieldGroups: {},
      relationships: [],
    },
    navigation: {
      menus: {},
    },
    pages: {},
    templates: {},
    components: {},
    designSystem: {
      colors: {},
      typography: {
        fontFamilies: {},
        scales: {},
      },
      spacing: {
        scale: [],
        commonPatterns: {},
      },
      shadows: {},
      borderRadius: {},
      breakpoints: {},
    },
    assets: {},
    generation: {
      config: {
        theme: {
          name: 'test-theme',
          version: '1.0.0',
          namespace: 'TestTheme',
          generateFunctions: true,
          generateTemplates: true,
          generateCSS: true,
          generateJS: true,
          cssPreprocessor: 'none',
          jsMinify: true,
        },
        plugin: {
          name: 'test-plugin',
          version: '1.0.0',
          namespace: 'TestPlugin',
          generateCPTs: true,
          generateACF: true,
          generateTaxonomies: true,
          generateMenus: true,
          generateHooks: true,
        },
        acf: {
          format: 'json',
          location: 'acf-json',
          autoLoad: true,
          generateFieldGroups: true,
        },
      },
      features: {
        responsive: true,
        accessibility: true,
        seo: true,
        performance: {
          minifyCss: true,
          minifyJs: true,
          lazyLoadImages: true,
          optimizeImages: true,
        },
      },
      strategies: {},
      postGeneration: {
        createSymbolicLinks: false,
        minifyOutput: true,
        createZip: true,
        includeReadme: true,
        includeInstallationGuide: true,
      },
    },
    validation: {
      isValid: true,
      errors: [],
      warnings: [],
      validationRules: [],
      completeness: {
        content: 1,
        structure: 1,
        styling: 1,
        generation: 1,
        overall: 1,
      },
      lastValidated: new Date().toISOString(),
    },
  } as Blueprint
}

/**
 * Create minimal valid mock ComponentLibrary for testing
 */
function createMockComponentLibrary(): ComponentLibrary {
  return {
    version: '1.0.0',
    stable: true,
    components: {},
  }
}

/**
 * Create mock GeneratorContext for testing
 */
export function createMockContext(): GeneratorContext {
  const logger = new ConsoleGeneratorLogger()
  const cache = new InMemoryGenerationCache()
  const utils = new GeneratorUtils()

  return {
    blueprint: createMockBlueprint(),
    componentLibrary: createMockComponentLibrary(),
    config: {
      theme: {
        name: 'test-theme',
        version: '1.0.0',
        namespace: 'TestTheme',
        textdomain: 'test-theme',
      },
      plugin: {
        name: 'test-plugin',
        version: '1.0.0',
        namespace: 'TestPlugin',
        textdomain: 'test-plugin',
      },
      acf: {
        format: 'json',
        location: 'acf-json',
      },
      performance: {
        minifyCss: true,
        minifyJs: true,
        lazyLoadImages: true,
      },
      debug: true,
    },
    logger,
    utils,
    cache,
    metadata: {
      projectId: 'proj_test_001',
      blueprintId: 'bp_test_001',
      blueprintVersion: 1,
      userId: 'user_test_001',
      requestId: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
      generatorVersion: '1.0.0',
    },
  }
}