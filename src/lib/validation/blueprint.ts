import { z } from 'zod'

// ============================================================================
// REUSABLE SCHEMAS
// ============================================================================

/**
 * Allows both absolute URLs and relative paths
 * Examples:
 *   - https://example.com/page
 *   - /contact
 *   - assets/logo.png
 *   - template-parts/hero.php
 */
export const UrlOrPathSchema = z.string().min(1).refine(
  (value) => {
    // Allow absolute URLs
    if (value.startsWith('http://') || value.startsWith('https://')) {
      try {
        new URL(value)
        return true
      } catch {
        return false
      }
    }
    // Allow relative paths (starting with /, assets/, template-parts/, etc.)
    if (value.startsWith('/') || value.includes('/') || value.includes('.')) {
      return true
    }
    // Allow simple domains without protocol (for backwards compatibility)
    if (value.includes('.') && !value.includes(' ')) {
      return true
    }
    return false
  },
  {
    message: 'Must be a valid URL (https://...) or relative path (/..., assets/..., etc.)',
  }
)

export const DataSourceMetadataSchema = z.object({
  source: z.enum(['scope_text', 'mockup', 'website_url', 'ai_synthesis', 'manual']),
  sourcePath: z.string().optional(),
  extractedAt: z.string().datetime().optional(),
  editable: z.boolean(),
  editableReason: z.string().optional(),
  locked: z.boolean().optional(),
  confidence: z.number().min(0).max(1).optional(),
  designTokenRef: z.string().optional(),
})

export const EditabilitySchema = z.object({
  editable: z.boolean(),
  editableFields: z.array(z.string()).optional(),
  nonEditableFields: z.array(z.string()).optional(),
  locked: z.boolean().optional(),
  notes: z.string().optional(),
})

// ============================================================================
// PROJECT SCHEMAS
// ============================================================================

export const AIMetadataSchema = z.object({
  primaryProvider: z.enum(['claude', 'openai', 'gemini', 'openrouter']),
  primaryModel: z.string().min(1),
  totalTokensUsed: z.number().int().nonnegative(),
  analysisNotes: z.string(),
})

export const ProjectMetadataSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  owner: z.object({
    userId: z.string().min(1),
    email: z.string().email(),
    name: z.string().min(1),
  }),
  status: z.enum(['in_progress', 'review', 'approved', 'archived']),
  tags: z.array(z.string()),
})

export const ProvenanceSourceSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['scope_text', 'mockup', 'website_url']),
  content: z.string().optional(),
  fileUrl: UrlOrPathSchema.optional(),
  uploadedAt: z.string().datetime(),
  fileName: z.string().min(1),
  checksum: z.string().min(1),
  analysisStatus: z.enum(['pending', 'analyzed', 'failed']).optional(),
  extractedElements: z.record(z.any()).optional(),
})

export const ProjectScopeSchema = z.object({
  sourceType: z.enum(['scope_text', 'mockup', 'website_url', 'hybrid']),
  sources: z.array(ProvenanceSourceSchema).min(1),
})

export const BlueprintVersionRecordSchema = z.object({
  version: z.number().int().positive(),
  blueprintId: z.string().min(1),
  createdAt: z.string().datetime(),
  createdBy: z.string().min(1),
  action: z.enum(['initial_generation', 'chat_update', 'regenerated']),
  changesSummary: z.string(),
})

export const ProjectSchema = z.object({
  id: z.string().min(1),
  metadata: ProjectMetadataSchema,
  scope: ProjectScopeSchema,
  versionHistory: z.array(BlueprintVersionRecordSchema),
  currentBlueprintVersion: z.number().int().positive(),
  aiMetadata: AIMetadataSchema,
})

// ============================================================================
// BLUEPRINT SCHEMAS
// ============================================================================

export const EditHistoryEntrySchema = z.object({
  timestamp: z.string().datetime(),
  action: z.enum(['created', 'analyzed', 'regenerated', 'chat_update']),
  source: z.enum(['scope_text', 'mockup', 'website_url', 'manual', 'chat']),
  editor: z.string().min(1),
  description: z.string(),
})

export const BlueprintMetadataSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  createdBy: z.string().min(1),
  editHistory: z.array(EditHistoryEntrySchema),
  schema_version: z.string(),
  frozen: z.boolean(),
})

export const DecisionReasoningSchema = z.object({
  decision: z.string(),
  reasoning: z.string(),
  confidence: z.number().min(0).max(1),
  alternatives: z.array(z.string()),
  selectedReason: z.string(),
  ai_reasoning: z.string().optional(),
})

export const ProvenanceSourceMappingSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['scope_text', 'mockup', 'website_url']),
  timestamp: z.string().datetime(),
  influence: z.array(z.string()),
  quotedContent: z.string().optional(),
})

export const ProvenanceSchema = z.object({
  reasoning: z.record(DecisionReasoningSchema),
  sources: z.array(ProvenanceSourceMappingSchema),
})

export const SiteInfoSchema = z.object({
  name: z.string().min(1).max(100),
  domain: z.string().min(1),
  tagline: z.string().max(200),
  description: z.string().max(500),
  branding: z.object({
    logoUrl: UrlOrPathSchema,
    logoAlt: z.string(),
    faviconUrl: UrlOrPathSchema,
    appleTouchIcon: UrlOrPathSchema,
  }),
  contact: z.object({
    email: z.string().email(),
    phone: z.string(),
    address: z.string(),
  }),
  socialMedia: z.object({
    facebook: UrlOrPathSchema.optional(),
    twitter: UrlOrPathSchema.optional(),
    linkedin: UrlOrPathSchema.optional(),
    instagram: UrlOrPathSchema.optional(),
  }),
  seo: z.object({
    defaultMetaDescription: z.string().max(160),
    defaultOGImage: UrlOrPathSchema,
    googleAnalyticsId: z.string().optional(),
    focusKeywords: z.array(z.string()),
  }),
  dataSourceMetadata: z.record(DataSourceMetadataSchema),
  editability: EditabilitySchema,
})

export const WordPressConfigSchema = z.object({
  theme: z.object({
    name: z.string().min(1),
    version: z.string(),
    namespace: z.string(),
    textdomain: z.string(),
    requiredWpVersion: z.string(),
    requiredPhpVersion: z.string(),
    supports: z.array(z.string()),
  }),
  plugin: z.object({
    name: z.string().min(1),
    version: z.string(),
    namespace: z.string(),
    textdomain: z.string(),
    requiredWpVersion: z.string(),
    requiredPhpVersion: z.string(),
    dependencies: z.array(z.string()),
  }),
  acf: z.object({
    version: z.string(),
    format: z.enum(['json', 'php']),
    location: z.string(),
    fieldGroupAutoLoad: z.boolean(),
  }),
  permalinkStructure: z.string(),
  readingSettings: z.object({
    postsPerPage: z.number().int().positive(),
    postsPerRss: z.number().int().positive(),
    rssFullText: z.boolean(),
  }),
  otherSettings: z.object({
    commentingEnabled: z.boolean(),
    trackbacksEnabled: z.boolean(),
    requireApproval: z.boolean(),
    requireNameEmail: z.boolean(),
  }),
})

export const ACFFieldSchema: z.ZodType<any> = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.string(),
  label: z.string().min(1),
  instructions: z.string().optional(),
  required: z.boolean().optional(),
  generationHint: z.string().optional(),
  example: z.string().optional(),
  maxLength: z.number().int().optional(),
  conditional: z.string().optional(),
  choices: z.record(z.string()).optional(),
  default: z.any().optional(),
  cssSelector: z.string().optional(),
  cssProperty: z.union([z.string(), z.array(z.string())]).optional(),
  dataSourceMetadata: DataSourceMetadataSchema.optional(),
  subFields: z.lazy((): z.ZodSchema => z.array(ACFFieldSchema)).optional(),
  rows: z.number().int().optional(),
})

export const ACFFieldGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  location: z.string(),
  position: z.string(),
  style: z.string(),
  labelPlacement: z.string(),
  instructionPlacement: z.string(),
  fields: z.array(ACFFieldSchema),
  confidence: z.number().min(0).max(1),
  editability: EditabilitySchema,
})

export const CustomPostTypeSchema = z.object({
  slug: z.string().min(1),
  singular: z.string().min(1),
  plural: z.string().min(1),
  description: z.string(),
  config: z.object({
    public: z.boolean(),
    publicly_queryable: z.boolean(),
    show_ui: z.boolean(),
    show_in_menu: z.boolean(),
    show_in_rest: z.boolean(),
    has_archive: z.boolean(),
    rewrite: z.object({
      slug: z.string(),
      with_front: z.boolean(),
    }),
  }),
  supports: z.array(z.string()),
  taxonomies: z.array(z.string()),
  acfFieldGroup: z.string(),
  confidence: z.number().min(0).max(1),
  editability: EditabilitySchema,
})

export const TaxonomySchema = z.object({
  name: z.string().min(1),
  singular: z.string().min(1),
  plural: z.string().min(1),
  description: z.string(),
  objectType: z.array(z.string()),
  config: z.object({
    public: z.boolean(),
    publicly_queryable: z.boolean(),
    show_ui: z.boolean(),
    show_in_menu: z.boolean(),
    show_in_rest: z.boolean(),
    rewrite: z.object({
      slug: z.string(),
      hierarchical: z.boolean(),
    }),
  }),
  confidence: z.number().min(0).max(1),
  editability: EditabilitySchema,
})

export const RelationshipSchema = z.object({
  id: z.string().min(1),
  fromPage: z.string().optional(),
  toContent: z.string().min(1),
  type: z.enum(['queried_posts', 'repeater', 'relationship']),
  description: z.string(),
  config: z.object({
    postType: z.string().optional(),
    postsPerPage: z.number().int().optional(),
    orderBy: z.string().optional(),
    order: z.string().optional(),
  }),
})

export const ContentModelSchema = z.object({
  customPostTypes: z.record(CustomPostTypeSchema),
  taxonomies: z.record(TaxonomySchema),
  acfFieldGroups: z.record(ACFFieldGroupSchema),
  relationships: z.array(RelationshipSchema),
})

export const MenuItemSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    type: z.enum(['home', 'post_type_archive', 'taxonomy_term', 'post', 'custom']),
    url: UrlOrPathSchema,
    postType: z.string().optional(),
    taxonomy: z.string().optional(),
    order: z.number().int().positive(),
    target: z.enum(['_self', '_blank']),
    children: z.array(MenuItemSchema).optional(),
  })
)

export const MenuSchema = z.object({
  location: z.string(),
  label: z.string(),
  description: z.string(),
  items: z.array(MenuItemSchema),
  confidence: z.number().min(0).max(1),
  editability: EditabilitySchema,
})

export const NavigationSchema = z.object({
  menus: z.record(MenuSchema),
})

export const PageSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['hero', 'services', 'testimonials', 'cta', 'contact_form']),
  componentId: z.string().min(1),
  order: z.number().int().positive(),
  visibility: z.enum(['public', 'private', 'draft']),
  confidence: z.number().min(0).max(1),
  queryConfig: z.object({
    source: z.string(),
    limit: z.number().int().positive(),
    orderBy: z.string(),
  }).optional(),
  editability: EditabilitySchema.optional(),
})

export const BlueprintPageSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['front_page', 'standard', 'archive']),
  postType: z.string(),
  slug: z.string().min(1),
  status: z.string(),
  title: z.string().min(1),
  description: z.string(),
  acfFieldGroup: z.string().optional(),
  template: z.string(),
  seo: z.object({
    metaDescription: z.string(),
    focusKeyword: z.string(),
    ogImage: UrlOrPathSchema,
  }),
  sections: z.array(PageSectionSchema),
  confidence: z.number().min(0).max(1),
  editability: EditabilitySchema,
})

export const TemplateSectionSchema = z.object({
  id: z.string().min(1),
  type: z.string(),
  componentId: z.string().optional(),
  dynamic: z.boolean().optional(),
  layout: z.string().optional(),
  itemComponent: z.string().optional(),
  itemsPerPage: z.number().int().optional(),
  columns: z.number().int().optional(),
})

export const TemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['front_page', 'page', 'archive', 'single']),
  templateFile: z.string(),
  description: z.string(),
  postTypes: z.array(z.string()).optional(),
  sections: z.array(TemplateSectionSchema),
})

export const ColorDefinitionSchema = z.object({
  name: z.string(),
  hex: z.string().regex(/^#[0-9A-F]{6}$/i),
  rgb: z.string(),
  usage: z.string(),
  variants: z.record(z.string()).optional(),
})

export const FontFamilySchema = z.object({
  name: z.string(),
  fontFamily: z.string(),
  fontWeight: z.number().int(),
  letterSpacing: z.string().optional(),
  lineHeight: z.number().optional(),
})

export const TypographyScaleSchema = z.object({
  fontSize: z.string(),
  lineHeight: z.number(),
  letterSpacing: z.string().optional(),
})

export const DesignSystemSchema = z.object({
  colors: z.record(ColorDefinitionSchema),
  typography: z.object({
    fontFamilies: z.record(FontFamilySchema),
    scales: z.record(TypographyScaleSchema),
  }),
  spacing: z.object({
    scale: z.array(z.number().int()),
    commonPatterns: z.record(z.string()),
  }),
  shadows: z.record(z.string()),
  borderRadius: z.record(z.string()),
  breakpoints: z.record(z.string()),
})

export const AssetSchema = z.object({
  type: z.string(),
  url: UrlOrPathSchema,
  formats: z.record(UrlOrPathSchema).optional(),
  dimensions: z.string().optional(),
  altText: z.string(),
})

export const IconSetSchema = z.object({
  type: z.string(),
  library: z.string(),
  version: z.string(),
  cdn: UrlOrPathSchema,
  usedIcons: z.array(z.string()),
})

export const AssetsSchema = z.object({
  logo: AssetSchema.optional(),
  favicon: AssetSchema.optional(),
  ogImage: AssetSchema.optional(),
  icons: IconSetSchema.optional(),
})

export const GenerationConfigSchema = z.object({
  config: z.object({
    theme: z.object({
      name: z.string(),
      version: z.string(),
      namespace: z.string(),
      generateFunctions: z.boolean(),
      generateTemplates: z.boolean(),
      generateCSS: z.boolean(),
      generateJS: z.boolean(),
      cssPreprocessor: z.string(),
      jsMinify: z.boolean(),
    }),
    plugin: z.object({
      name: z.string(),
      version: z.string(),
      namespace: z.string(),
      generateCPTs: z.boolean(),
      generateACF: z.boolean(),
      generateTaxonomies: z.boolean(),
      generateMenus: z.boolean(),
      generateHooks: z.boolean(),
    }),
    acf: z.object({
      format: z.string(),
      location: z.string(),
      autoLoad: z.boolean(),
      generateFieldGroups: z.boolean(),
    }),
  }),
  features: z.object({
    responsive: z.boolean(),
    accessibility: z.boolean(),
    seo: z.boolean(),
    performance: z.object({
      minifyCss: z.boolean(),
      minifyJs: z.boolean(),
      lazyLoadImages: z.boolean(),
      optimizeImages: z.boolean(),
    }),
  }),
  strategies: z.record(z.string()),
  postGeneration: z.object({
    createSymbolicLinks: z.boolean(),
    minifyOutput: z.boolean(),
    createZip: z.boolean(),
    includeReadme: z.boolean(),
    includeInstallationGuide: z.boolean(),
  }),
})

export const ValidationRuleSchema = z.object({
  rule: z.string(),
  status: z.enum(['pass', 'fail', 'warning']),
})

export const ValidationStateSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  validationRules: z.array(ValidationRuleSchema),
  completeness: z.object({
    content: z.number().min(0).max(1),
    structure: z.number().min(0).max(1),
    styling: z.number().min(0).max(1),
    generation: z.number().min(0).max(1),
    overall: z.number().min(0).max(1),
  }),
  lastValidated: z.string().datetime(),
})

export const BlueprintComponentReferenceSchema = z.object({
  id: z.string().min(1),
  libraryVersion: z.string(),
  componentId: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['hero', 'services', 'testimonials', 'cta', 'contact_form']),
  acfFieldGroupId: z.string().min(1),
  cptName: z.string().optional(),
  templatePath: z.string(),
})

export const BlueprintSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  version: z.number().int().positive(),
  metadata: BlueprintMetadataSchema,
  provenance: ProvenanceSchema,
  site: SiteInfoSchema,
  wordpress: WordPressConfigSchema,
  contentModel: ContentModelSchema,
  navigation: NavigationSchema,
  pages: z.record(BlueprintPageSchema),
  templates: z.record(TemplateSchema),
  components: z.record(BlueprintComponentReferenceSchema),
  designSystem: DesignSystemSchema,
  assets: AssetsSchema,
  generation: GenerationConfigSchema,
  validation: ValidationStateSchema,
})

// ============================================================================
// COMPONENT LIBRARY SCHEMAS
// ============================================================================

export const ChangelogEntrySchema = z.object({
  version: z.string(),
  date: z.string(),
  changes: z.string(),
  breaking: z.boolean(),
})

export const ComponentVariantSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  layout: z.string(),
})

export const ComponentDependenciesSchema = z.object({
  componentDependencies: z.array(z.string()),
  pluginDependencies: z.array(z.string()),
  themeDependencies: z.array(z.string()),
  cptDependencies: z.array(z.string()).optional(),
  taxonomyDependencies: z.array(z.string()).optional(),
})

export const ComponentWordPressConfigSchema = z.object({
  acfFieldGroup: ACFFieldGroupSchema,
  cptName: z.string(),
  cptQuery: z.any().optional(),
  templateFile: z.string(),
})

export const ComponentGenerationConfigSchema = z.object({
  cssFile: z.string().optional(),
  jsFile: z.string().optional(),
  generateACF: z.boolean(),
  generateTemplate: z.boolean(),
  generateCSS: z.boolean(),
  generateJS: z.boolean(),
  generateValidation: z.boolean().optional(),
  strategies: z.record(z.string()),
})

export const LayerMappingSchema = z.object({
  layerName: z.string(),
  acfField: z.string().optional(),
  cssSelector: z.string().optional(),
  cssProperty: z.union([z.string(), z.array(z.string())]).optional(),
  properties: z.array(z.string()).optional(),
})

export const MockupMappingSchema = z.object({
  elementName: z.string(),
  figmaComponentId: z.string(),
  layers: z.array(LayerMappingSchema),
  layout: z.object({
    type: z.string(),
    columns: z.number().int().optional(),
    gap: z.string().optional(),
  }).optional(),
  cardMapping: z.object({
    figmaComponentId: z.string(),
    layers: z.array(LayerMappingSchema),
  }).optional(),
})

export const ADRSchema = z.object({
  title: z.string(),
  status: z.enum(['approved', 'rejected', 'pending']),
  context: z.string(),
  decision: z.string(),
  consequences: z.array(z.string()),
  alternatives: z.array(z.string()),
  decisionDate: z.string(),
  decisionMaker: z.string(),
})

export const LibraryComponentSchema = z.object({
  id: z.string().min(1),
  libraryVersion: z.string(),
  name: z.string().min(1),
  type: z.enum(['hero', 'services', 'testimonials', 'cta', 'contact_form']),
  category: z.string(),
  description: z.string(),
  stability: z.enum(['stable', 'beta', 'deprecated']),
  released: z.string().datetime(),
  changelog: z.array(ChangelogEntrySchema),
  variants: z.array(ComponentVariantSchema),
  dependencies: ComponentDependenciesSchema,
  wordpress: ComponentWordPressConfigSchema,
  generation: ComponentGenerationConfigSchema,
  styles: z.record(z.any()),
  mockupMapping: MockupMappingSchema,
  adr: z.record(ADRSchema),
})

export const ComponentLibrarySchema = z.object({
  version: z.string(),
  stable: z.boolean(),
  components: z.record(LibraryComponentSchema),
})

// ============================================================================
// DEPENDENCY GRAPH SCHEMAS
// ============================================================================

export const DependencyNodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['component', 'post_type', 'taxonomy', 'acf_field_group', 'page', 'template']),
  label: z.string(),
  version: z.string(),
})

export const DependencyEdgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  type: z.enum(['contains', 'queries', 'uses', 'has_taxonomy']),
  label: z.string(),
})

export const DependencyGraphSchema = z.object({
  version: z.string(),
  generatedAt: z.string().datetime(),
  nodes: z.array(DependencyNodeSchema),
  edges: z.array(DependencyEdgeSchema),
  circularDependencies: z.array(z.array(z.string())),
  orphanedComponents: z.array(z.string()),
  unreachedComponents: z.array(z.string()),
})

// ============================================================================
// FILE MANIFEST SCHEMAS
// ============================================================================

export const ManifestFileSchema = z.object({
  id: z.string().min(1),
  path: z.string().min(1),
  type: z.string(),
  component: z.string().optional(),
  description: z.string(),
  size: z.number().int().nonnegative(),
  checksum: z.string().min(1),
  generatedFrom: z.object({
    source: z.string(),
    strategy: z.string(),
  }),
  generated: z.boolean(),
  editable: z.boolean(),
  editableReason: z.string(),
})

export const FileStatisticsSchema = z.object({
  totalFiles: z.number().int().nonnegative(),
  phpFiles: z.number().int().nonnegative(),
  jsonFiles: z.number().int().nonnegative(),
  cssFiles: z.number().int().nonnegative(),
  jsFiles: z.number().int().nonnegative(),
  totalSize: z.number().int().nonnegative(),
  generatedFiles: z.number().int().nonnegative(),
  editableFiles: z.number().int().nonnegative(),
  autoGeneratedFiles: z.number().int().nonnegative(),
})

export const FileManifestSchema = z.object({
  version: z.string(),
  generatedAt: z.string().datetime(),
  generationJobId: z.string().min(1),
  files: z.array(ManifestFileSchema),
  statistics: FileStatisticsSchema,
})

// ============================================================================
// CHANGE MANIFEST SCHEMAS
// ============================================================================

export const ChangeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['component_added', 'component_removed', 'component_property_updated', 'field_value_updated', 'field_added', 'field_removed']),
  affectedPath: z.string(),
  previousValue: z.any().optional(),
  newValue: z.any().optional(),
  description: z.string(),
  requiresFileGeneration: z.boolean(),
  filesAffected: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(1).optional(),
  dataSourceMetadata: DataSourceMetadataSchema.optional(),
  impactAnalysis: z.object({
    componentsAffected: z.array(z.string()),
    cascadingChanges: z.boolean(),
  }).optional(),
  migrationRequired: z.boolean().optional(),
  migrationNotes: z.string().optional(),
  rollbackable: z.boolean().optional(),
  rollbackPath: z.string().optional(),
})

export const ChangeSummarySchema = z.object({
  totalChanges: z.number().int().nonnegative(),
  componentsAdded: z.number().int().nonnegative(),
  componentsRemoved: z.number().int().nonnegative(),
  componentsModified: z.number().int().nonnegative(),
  fieldsAdded: z.number().int().nonnegative(),
  fieldsRemoved: z.number().int().nonnegative(),
  filesNeedingRegeneration: z.number().int().nonnegative(),
  nonBreakingChanges: z.boolean(),
})

export const RegenerationStrategySchema = z.object({
  fullRegeneration: z.boolean(),
  affectedFiles: z.array(z.string()),
  order: z.array(z.string()),
})

export const ChangeManifestSchema = z.object({
  version: z.string(),
  previousBlueprintVersion: z.number().int().nonnegative(),
  currentBlueprintVersion: z.number().int().positive(),
  changedAt: z.string().datetime(),
  changedBy: z.string().min(1),
  action: z.string(),
  changes: z.array(ChangeSchema),
  summary: ChangeSummarySchema,
  regenerationStrategy: RegenerationStrategySchema,
})

// ============================================================================
// COMPLETE ARCHITECTURE SCHEMA
// ============================================================================

export const ScopeWPArchitectureSchema = z.object({
  project: ProjectSchema,
  blueprint: BlueprintSchema,
  componentLibrary: ComponentLibrarySchema,
  dependencyGraph: DependencyGraphSchema,
  fileManifest: FileManifestSchema,
  changeManifest: ChangeManifestSchema.optional(),
})

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

export function validateBlueprint(data: unknown) {
  try {
    const result = BlueprintSchema.parse(data)
    return { valid: true, data: result, errors: [] }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
        code: err.code,
      }))
      return { valid: false, data: null, errors }
    }
    return { valid: false, data: null, errors: [{ message: String(error) }] }
  }
}

export function validateArchitecture(data: unknown) {
  try {
    const result = ScopeWPArchitectureSchema.parse(data)
    return { valid: true, data: result, errors: [] }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
        code: err.code,
      }))
      return { valid: false, data: null, errors }
    }
    return { valid: false, data: null, errors: [{ message: String(error) }] }
  }
}