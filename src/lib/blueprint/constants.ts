/**
 * Blueprint Constants and Defaults
 * Used during blueprint generation and validation
 */

// ============================================================================
// SCHEMA VERSION
// ============================================================================

export const BLUEPRINT_SCHEMA_VERSION = '1.0.0'
export const COMPONENT_LIBRARY_VERSION = '1.0.0'

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULT_THEME_NAME = 'scope-wp-theme'
export const DEFAULT_THEME_VERSION = '1.0.0'
export const DEFAULT_THEME_NAMESPACE = 'ScopeWP\\Theme'
export const DEFAULT_THEME_TEXTDOMAIN = 'scope-wp-theme'

export const DEFAULT_PLUGIN_NAME = 'scope-wp-plugin'
export const DEFAULT_PLUGIN_VERSION = '1.0.0'
export const DEFAULT_PLUGIN_NAMESPACE = 'ScopeWP\\Plugin'
export const DEFAULT_PLUGIN_TEXTDOMAIN = 'scope-wp-plugin'

export const DEFAULT_WP_VERSION = '6.0'
export const DEFAULT_PHP_VERSION = '8.1'

export const DEFAULT_ACF_VERSION = '6.2.0+'
export const DEFAULT_ACF_FORMAT = 'json'
export const DEFAULT_ACF_LOCATION = 'acf-json'

// ============================================================================
// MVP COMPONENTS
// ============================================================================

export const MVP_COMPONENTS = {
  HERO: 'comp_hero_landing',
  SERVICES: 'comp_services_grid',
  TESTIMONIALS: 'comp_testimonials_carousel',
  CTA: 'comp_cta_primary',
  CONTACT_FORM: 'comp_contact_form',
} as const

export const MVP_COMPONENT_TYPES = [
  'hero',
  'services',
  'testimonials',
  'cta',
  'contact_form',
] as const

// ============================================================================
// COMPONENT TYPES
// ============================================================================

export const COMPONENT_TYPES = {
  HERO: 'hero',
  SERVICES: 'services',
  TESTIMONIALS: 'testimonials',
  CTA: 'cta',
  CONTACT_FORM: 'contact_form',
} as const

export const COMPONENT_CATEGORIES = {
  SECTION: 'section',
  FORM: 'form',
  HEADER: 'header',
  FOOTER: 'footer',
} as const

// ============================================================================
// DATA SOURCE TYPES
// ============================================================================

export const DATA_SOURCE_TYPES = {
  SCOPE_TEXT: 'scope_text',
  MOCKUP: 'mockup',
  WEBSITE_URL: 'website_url',
  AI_SYNTHESIS: 'ai_synthesis',
  MANUAL: 'manual',
} as const

// ============================================================================
// EDITABILITY RULES
// ============================================================================

export const EDITABILITY_RULES = {
  // Fields that are always editable
  ALWAYS_EDITABLE: [
    'site.name',
    'site.tagline',
    'site.description',
    'site.contact.email',
    'site.contact.phone',
    'site.contact.address',
    'designSystem.colors.primary.hex',
    'designSystem.colors.secondary.hex',
    'designSystem.colors.accent.hex',
  ],
  // Fields that are never editable
  NEVER_EDITABLE: [
    'blueprint.id',
    'blueprint.projectId',
    'blueprint.version',
    'blueprint.metadata.createdAt',
    'blueprint.metadata.createdBy',
    'contentModel.customPostTypes.*.slug',
    'contentModel.customPostTypes.*.acfFieldGroup',
  ],
  // Component structure fields (locked)
  LOCKED: [
    'pages.*.sections.*.type',
    'templates.*.type',
    'components.*.type',
  ],
}

// ============================================================================
// DEFAULT DESIGN COLORS
// ============================================================================

export const DEFAULT_COLORS = {
  primary: {
    name: 'Primary',
    hex: '#2563eb',
    rgb: 'rgb(37, 99, 235)',
    usage: 'CTAs, headlines, primary elements',
    variants: {
      '50': '#eff6ff',
      '100': '#dbeafe',
      '200': '#bfdbfe',
      '300': '#93c5fd',
      '400': '#60a5fa',
      '500': '#3b82f6',
      '600': '#2563eb',
      '700': '#1d4ed8',
      '800': '#1e40af',
      '900': '#1e3a8a',
    },
  },
  secondary: {
    name: 'Secondary',
    hex: '#f3f4f6',
    rgb: 'rgb(243, 244, 246)',
    usage: 'Backgrounds, dividers',
  },
  accent: {
    name: 'Accent',
    hex: '#dc2626',
    rgb: 'rgb(220, 38, 38)',
    usage: 'Alerts, highlights, important items',
  },
  neutral: {
    name: 'Neutral',
    hex: '#6b7280',
    rgb: 'rgb(107, 114, 128)',
    usage: 'Text, borders',
    variants: {
      '50': '#f9fafb',
      '100': '#f3f4f6',
      '200': '#e5e7eb',
      '300': '#d1d5db',
      '400': '#9ca3af',
      '500': '#6b7280',
      '600': '#4b5563',
      '700': '#374151',
      '800': '#1f2937',
      '900': '#111827',
    },
  },
} as const

// ============================================================================
// DEFAULT TYPOGRAPHY
// ============================================================================

export const DEFAULT_TYPOGRAPHY = {
  fontFamilies: {
    headings: {
      name: 'Headings',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      fontWeight: 600,
      letterSpacing: '-0.5px',
    },
    body: {
      name: 'Body',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    mono: {
      name: 'Monospace',
      fontFamily: '"Courier New", Courier, monospace',
      fontWeight: 400,
    },
  },
  scales: {
    h1: { fontSize: '48px', lineHeight: 1.2, letterSpacing: '-1px' },
    h2: { fontSize: '36px', lineHeight: 1.3 },
    h3: { fontSize: '28px', lineHeight: 1.4 },
    h4: { fontSize: '20px' },
    h5: { fontSize: '16px' },
    h6: { fontSize: '14px' },
    body: { fontSize: '16px', lineHeight: 1.6 },
    small: { fontSize: '14px' },
  },
} as const

// ============================================================================
// DEFAULT SPACING
// ============================================================================

export const DEFAULT_SPACING = {
  scale: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96],
  commonPatterns: {
    sectionPadding: '80px 40px',
    componentGap: '24px',
    elementMargin: '16px',
  },
} as const

// ============================================================================
// DEFAULT SHADOWS
// ============================================================================

export const DEFAULT_SHADOWS = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
} as const

// ============================================================================
// DEFAULT BREAKPOINTS
// ============================================================================

export const DEFAULT_BREAKPOINTS = {
  mobile: '0px',
  tablet: '768px',
  desktop: '1024px',
  wide: '1280px',
} as const

// ============================================================================
// VALIDATION CONSTANTS
// ============================================================================

export const VALIDATION_RULES = {
  ALL_PAGES_HAVE_TEMPLATES: 'all_pages_have_templates',
  ALL_COMPONENTS_HAVE_ACF_CONFIG: 'all_components_have_acf_config',
  ALL_COMPONENTS_HAVE_GENERATION_HINTS: 'all_components_have_generation_hints',
  NO_CIRCULAR_DEPENDENCIES: 'no_circular_dependencies',
  ALL_COLORS_HAVE_VARIANTS: 'all_colors_have_variants',
  NO_ORPHANED_COMPONENTS: 'no_orphaned_components',
  VALID_MENU_LINKS: 'valid_menu_links',
} as const

// ============================================================================
// CONFIDENCE THRESHOLDS
// ============================================================================

export const CONFIDENCE_THRESHOLDS = {
  HIGH: 0.85,
  MEDIUM: 0.65,
  LOW: 0.45,
} as const

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getComponentPath(_componentId: string, type: string): string {
  const componentDir = type.toLowerCase().replace(/_/g, '-')
  return `template-parts/${componentDir}.php`
}

export function getComponentCSSPath(_componentId: string, type: string): string {
  const fileName = type.toLowerCase().replace(/_/g, '-')
  return `assets/css/components/${fileName}.css`
}

export function getComponentJSPath(_componentId: string, type: string): string {
  const fileName = type.toLowerCase().replace(/_/g, '-')
  return `assets/js/components/${fileName}.js`
}

export function getACFFieldGroupFileName(fieldGroupId: string): string {
  return `group_${fieldGroupId}.json`
}

export function isMVPComponent(componentId: string): boolean {
  return Object.values(MVP_COMPONENTS).includes(componentId as never)
}

export function isEditableField(fieldPath: string): boolean {
  const alwaysEditable = EDITABILITY_RULES.ALWAYS_EDITABLE.some(
    (path) => fieldPath === path || fieldPath.startsWith(path.replace('*', ''))
  )

  const neverEditable = EDITABILITY_RULES.NEVER_EDITABLE.some(
    (path) => fieldPath === path || fieldPath.startsWith(path.replace('*', ''))
  )

  if (alwaysEditable) return true
  if (neverEditable) return false

  // Default: editable
  return true
}

export function getConfidenceLabel(confidence: number): 'high' | 'medium' | 'low' {
  if (confidence >= CONFIDENCE_THRESHOLDS.HIGH) return 'high'
  if (confidence >= CONFIDENCE_THRESHOLDS.MEDIUM) return 'medium'
  return 'low'
}

export function generateBlueprintId(): string {
  return `bp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function generateProjectId(): string {
  return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function generateComponentId(): string {
  return `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}