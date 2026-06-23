/**
 * ScopeWP AI Architecture v1.0
 * Core model is frozen. Future changes must be additive or documented through ADRs.
 */

// ============================================================================
// PROJECT
// ============================================================================

export interface Project {
  id: string
  metadata: ProjectMetadata
  scope: ProjectScope
  versionHistory: BlueprintVersionRecord[]
  currentBlueprintVersion: number
  aiMetadata: AIMetadata
}

export interface ProjectMetadata {
  name: string
  description: string
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
  owner: {
    userId: string
    email: string
    name: string
  }
  status: 'in_progress' | 'review' | 'approved' | 'archived'
  tags: string[]
}

export interface ProjectScope {
  sourceType: 'scope_text' | 'mockup' | 'website_url' | 'hybrid'
  sources: ProvenanceSource[]
}

export interface ProvenanceSource {
  id: string
  type: 'scope_text' | 'mockup' | 'website_url'
  content?: string
  fileUrl?: string
  uploadedAt: string
  fileName: string
  checksum: string
  analysisStatus?: 'pending' | 'analyzed' | 'failed'
  extractedElements?: Record<string, any>
}

export interface BlueprintVersionRecord {
  version: number
  blueprintId: string
  createdAt: string
  createdBy: string
  action: 'initial_generation' | 'chat_update' | 'regenerated'
  changesSummary: string
}

export interface AIMetadata {
  primaryProvider: 'claude' | 'openai' | 'gemini' | 'openrouter'
  primaryModel: string
  totalTokensUsed: number
  analysisNotes: string
}

// ============================================================================
// BLUEPRINT
// ============================================================================

export interface Blueprint {
  id: string
  projectId: string
  version: number
  metadata: BlueprintMetadata
  provenance: Provenance
  site: SiteInfo
  wordpress: WordPressConfig
  contentModel: ContentModel
  navigation: Navigation
  pages: Record<string, BlueprintPage>
  templates: Record<string, Template>
  components: Record<string, BlueprintComponentReference>
  designSystem: DesignSystem
  assets: Assets
  generation: GenerationConfig
  validation: ValidationState
}

export interface BlueprintMetadata {
  createdAt: string
  updatedAt: string
  createdBy: string
  editHistory: EditHistoryEntry[]
  schema_version: string
  frozen: boolean
}

export interface EditHistoryEntry {
  timestamp: string
  action: 'created' | 'analyzed' | 'regenerated' | 'chat_update'
  source: 'scope_text' | 'mockup' | 'website_url' | 'manual' | 'chat'
  editor: string
  description: string
}

export interface Provenance {
  reasoning: Record<string, DecisionReasoning>
  sources: ProvenanceSourceMapping[]
}

export interface DecisionReasoning {
  decision: string
  reasoning: string
  confidence: number
  alternatives: string[]
  selectedReason: string
  ai_reasoning?: string
}

export interface ProvenanceSourceMapping {
  id: string
  type: 'scope_text' | 'mockup' | 'website_url'
  timestamp: string
  influence: string[]
  quotedContent?: string
}

export interface DataSourceMetadata {
  source: 'scope_text' | 'mockup' | 'website_url' | 'ai_synthesis' | 'manual'
  sourcePath?: string
  extractedAt?: string
  editable: boolean
  editableReason?: string
  locked?: boolean
  confidence?: number
  designTokenRef?: string
}

export interface SiteInfo {
  name: string
  domain: string
  tagline: string
  description: string
  branding: {
    logoUrl: string
    logoAlt: string
    faviconUrl: string
    appleTouchIcon: string
  }
  contact: {
    email: string
    phone: string
    address: string
  }
  socialMedia: {
    facebook?: string
    twitter?: string
    linkedin?: string
    instagram?: string
  }
  seo: {
    defaultMetaDescription: string
    defaultOGImage: string
    googleAnalyticsId?: string
    focusKeywords: string[]
  }
  dataSourceMetadata: Record<string, DataSourceMetadata>
  editability: {
    editable: boolean
    editableFields: string[]
    notes: string
  }
}

export interface WordPressConfig {
  theme: {
    name: string
    version: string
    namespace: string
    textdomain: string
    requiredWpVersion: string
    requiredPhpVersion: string
    supports: string[]
  }
  plugin: {
    name: string
    version: string
    namespace: string
    textdomain: string
    requiredWpVersion: string
    requiredPhpVersion: string
    dependencies: string[]
  }
  acf: {
    version: string
    format: 'json' | 'php'
    location: string
    fieldGroupAutoLoad: boolean
  }
  permalinkStructure: string
  readingSettings: {
    postsPerPage: number
    postsPerRss: number
    rssFullText: boolean
  }
  otherSettings: {
    commentingEnabled: boolean
    trackbacksEnabled: boolean
    requireApproval: boolean
    requireNameEmail: boolean
  }
}

export interface ContentModel {
  customPostTypes: Record<string, CustomPostType>
  taxonomies: Record<string, Taxonomy>
  acfFieldGroups: Record<string, ACFFieldGroup>
  relationships: Relationship[]
}

export interface CustomPostType {
  slug: string
  singular: string
  plural: string
  description: string
  config: {
    public: boolean
    publicly_queryable: boolean
    show_ui: boolean
    show_in_menu: boolean
    show_in_rest: boolean
    has_archive: boolean
    rewrite: {
      slug: string
      with_front: boolean
    }
  }
  supports: string[]
  taxonomies: string[]
  acfFieldGroup: string
  confidence: number
  editability: {
    editable: boolean
    notes: string
  }
}

export interface Taxonomy {
  name: string
  singular: string
  plural: string
  description: string
  objectType: string[]
  config: {
    public: boolean
    publicly_queryable: boolean
    show_ui: boolean
    show_in_menu: boolean
    show_in_rest: boolean
    rewrite: {
      slug: string
      hierarchical: boolean
    }
  }
  confidence: number
  editability: {
    editable: boolean
    editableFields: string[]
    notes: string
  }
}

export interface ACFFieldGroup {
  id: string
  title: string
  location: string
  position: string
  style: string
  labelPlacement: string
  instructionPlacement: string
  fields: ACFField[]
  confidence: number
  editability: {
    editable: boolean
    editableFields?: string[]
  }
}

export interface ACFField {
  id: string
  name: string
  type: string
  label: string
  instructions?: string
  required?: boolean
  generationHint?: string
  example?: string
  maxLength?: number
  conditional?: string
  choices?: Record<string, string>
  default?: any
  cssSelector?: string
  cssProperty?: string[]
  dataSourceMetadata?: DataSourceMetadata
  subFields?: ACFField[]
  rows?: number
}

export interface Relationship {
  id: string
  fromPage?: string
  toContent: string
  type: 'queried_posts' | 'repeater' | 'relationship'
  description: string
  config: {
    postType?: string
    postsPerPage?: number
    orderBy?: string
    order?: string
  }
}

export interface Navigation {
  menus: Record<string, Menu>
}

export interface Menu {
  location: string
  label: string
  description: string
  items: MenuItem[]
  confidence: number
  editability: {
    editable: boolean
    editableFields: string[]
    notes: string
  }
}

export interface MenuItem {
  id: string
  title: string
  type: 'home' | 'post_type_archive' | 'taxonomy_term' | 'post' | 'custom'
  url: string
  postType?: string
  taxonomy?: string
  order: number
  target: '_self' | '_blank'
  children?: MenuItem[]
}

export interface BlueprintPage {
  id: string
  name: string
  type: 'front_page' | 'standard' | 'archive'
  postType: string
  slug: string
  status: string
  title: string
  description: string
  acfFieldGroup?: string
  template: string
  seo: {
    metaDescription: string
    focusKeyword: string
    ogImage: string
  }
  sections: PageSection[]
  confidence: number
  editability: {
    editable: boolean
    notes: string
  }
}

export interface PageSection {
  id: string
  type: ComponentType
  componentId: string
  order: number
  visibility: 'public' | 'private' | 'draft'
  confidence: number
  queryConfig?: {
    source: string
    limit: number
    orderBy: string
  }
  editability?: {
    editable: boolean
    editableFields?: string[]
  }
}

export interface Template {
  id: string
  name: string
  type: 'front_page' | 'page' | 'archive' | 'single'
  templateFile: string
  description: string
  postTypes?: string[]
  sections: TemplateSection[]
}

export interface TemplateSection {
  id: string
  type: string
  componentId?: string
  dynamic?: boolean
  layout?: string
  itemComponent?: string
  itemsPerPage?: number
  columns?: number
}

export interface BlueprintComponentReference {
  id: string
  libraryVersion: string
  componentId: string
  name: string
  type: ComponentType
  acfFieldGroupId: string
  cptName?: string
  templatePath: string
}

export type ComponentType = 'hero' | 'services' | 'testimonials' | 'cta' | 'contact_form'

export interface DesignSystem {
  colors: Record<string, ColorDefinition>
  typography: {
    fontFamilies: Record<string, FontFamily>
    scales: Record<string, TypographyScale>
  }
  spacing: {
    scale: number[]
    commonPatterns: Record<string, string>
  }
  shadows: Record<string, string>
  borderRadius: Record<string, string>
  breakpoints: Record<string, string>
}

export interface ColorDefinition {
  name: string
  hex: string
  rgb: string
  usage: string
  variants?: Record<string, string>
}

export interface FontFamily {
  name: string
  fontFamily: string
  fontWeight: number
  letterSpacing?: string
  lineHeight?: number
}

export interface TypographyScale {
  fontSize: string
  lineHeight: number
  letterSpacing?: string
}

export interface Assets {
  logo?: Asset
  favicon?: Asset
  ogImage?: Asset
  icons?: IconSet
}

export interface Asset {
  type: string
  url: string
  formats?: Record<string, string>
  dimensions?: string
  altText: string
}

export interface IconSet {
  type: string
  library: string
  version: string
  cdn: string
  usedIcons: string[]
}

export interface GenerationConfig {
  config: {
    theme: {
      name: string
      version: string
      namespace: string
      generateFunctions: boolean
      generateTemplates: boolean
      generateCSS: boolean
      generateJS: boolean
      cssPreprocessor: string
      jsMinify: boolean
    }
    plugin: {
      name: string
      version: string
      namespace: string
      generateCPTs: boolean
      generateACF: boolean
      generateTaxonomies: boolean
      generateMenus: boolean
      generateHooks: boolean
    }
    acf: {
      format: string
      location: string
      autoLoad: boolean
      generateFieldGroups: boolean
    }
  }
  features: {
    responsive: boolean
    accessibility: boolean
    seo: boolean
    performance: {
      minifyCss: boolean
      minifyJs: boolean
      lazyLoadImages: boolean
      optimizeImages: boolean
    }
  }
  strategies: Record<string, string>
  postGeneration: {
    createSymbolicLinks: boolean
    minifyOutput: boolean
    createZip: boolean
    includeReadme: boolean
    includeInstallationGuide: boolean
  }
}

export interface ValidationState {
  isValid: boolean
  errors: string[]
  warnings: string[]
  validationRules: ValidationRule[]
  completeness: {
    content: number
    structure: number
    styling: number
    generation: number
    overall: number
  }
  lastValidated: string
}

export interface ValidationRule {
  rule: string
  status: 'pass' | 'fail' | 'warning'
}

// ============================================================================
// COMPONENT LIBRARY
// ============================================================================

export interface ComponentLibrary {
  version: string
  stable: boolean
  components: Record<string, LibraryComponent>
}

export interface LibraryComponent {
  id: string
  libraryVersion: string
  name: string
  type: ComponentType
  category: string
  description: string
  stability: 'stable' | 'beta' | 'deprecated'
  released: string
  changelog: ChangelogEntry[]
  variants: ComponentVariant[]
  dependencies: ComponentDependencies
  wordpress: ComponentWordPressConfig
  generation: ComponentGenerationConfig
  styles: Record<string, any>
  mockupMapping: MockupMapping
  adr: Record<string, ADR>
}

export interface ChangelogEntry {
  version: string
  date: string
  changes: string
  breaking: boolean
}

export interface ComponentVariant {
  id: string
  name: string
  description: string
  layout: string
}

export interface ComponentDependencies {
  componentDependencies: string[]
  pluginDependencies: string[]
  themeDependencies: string[]
  cptDependencies?: string[]
  taxonomyDependencies?: string[]
}

export interface ComponentWordPressConfig {
  acfFieldGroup: ACFFieldGroup
  cptName?: string
  cptQuery?: {
    postsPerPage: number
    orderBy: string
    order: string
  }
  templateFile: string
}

export interface ComponentGenerationConfig {
  cssFile?: string
  jsFile?: string
  generateACF: boolean
  generateTemplate: boolean
  generateCSS: boolean
  generateJS: boolean
  generateValidation?: boolean
  strategies: Record<string, string>
}

export interface MockupMapping {
  elementName: string
  figmaComponentId: string
  layers: LayerMapping[]
  layout?: {
    type: string
    columns?: number
    gap?: string
  }
  cardMapping?: {
    figmaComponentId: string
    layers: LayerMapping[]
  }
}

export interface LayerMapping {
  layerName: string
  acfField?: string
  cssSelector?: string
  cssProperty?: string | string[]
  properties?: string[]
}

export interface ADR {
  title: string
  status: 'approved' | 'rejected' | 'pending'
  context: string
  decision: string
  consequences: string[]
  alternatives: string[]
  decisionDate: string
  decisionMaker: string
}

// ============================================================================
// DEPENDENCY GRAPH
// ============================================================================

export interface DependencyGraph {
  version: string
  generatedAt: string
  nodes: DependencyNode[]
  edges: DependencyEdge[]
  circularDependencies: string[][]
  orphanedComponents: string[]
  unreachedComponents: string[]
}

export interface DependencyNode {
  id: string
  type: 'component' | 'post_type' | 'taxonomy' | 'acf_field_group' | 'page' | 'template'
  label: string
  version: string
}

export interface DependencyEdge {
  from: string
  to: string
  type: 'contains' | 'queries' | 'uses' | 'has_taxonomy'
  label: string
}

// ============================================================================
// FILE MANIFEST
// ============================================================================

export interface FileManifest {
  version: string
  generatedAt: string
  generationJobId: string
  files: ManifestFile[]
  statistics: FileStatistics
}

export interface ManifestFile {
  id: string
  path: string
  type: string
  component?: string
  description: string
  size: number
  checksum: string
  generatedFrom: {
    source: string
    strategy: string
  }
  generated: boolean
  editable: boolean
  editableReason: string
}

export interface FileStatistics {
  totalFiles: number
  phpFiles: number
  jsonFiles: number
  cssFiles: number
  jsFiles: number
  totalSize: number
  generatedFiles: number
  editableFiles: number
  autoGeneratedFiles: number
}

// ============================================================================
// CHANGE MANIFEST
// ============================================================================

export interface ChangeManifest {
  version: string
  previousBlueprintVersion: number
  currentBlueprintVersion: number
  changedAt: string
  changedBy: string
  action: string
  changes: Change[]
  summary: ChangeSummary
  regenerationStrategy: RegenerationStrategy
}

export interface Change {
  id: string
  type: 'component_added' | 'component_removed' | 'component_property_updated' | 'field_value_updated' | 'field_added' | 'field_removed'
  affectedPath: string
  previousValue?: any
  newValue?: any
  description: string
  requiresFileGeneration: boolean
  filesAffected?: string[]
  confidence?: number
  dataSourceMetadata?: DataSourceMetadata
  impactAnalysis?: {
    componentsAffected: string[]
    cascadingChanges: boolean
  }
  migrationRequired?: boolean
  migrationNotes?: string
  rollbackable?: boolean
  rollbackPath?: string
}

export interface ChangeSummary {
  totalChanges: number
  componentsAdded: number
  componentsRemoved: number
  componentsModified: number
  fieldsAdded: number
  fieldsRemoved: number
  filesNeedingRegeneration: number
  nonBreakingChanges: boolean
}

export interface RegenerationStrategy {
  fullRegeneration: boolean
  affectedFiles: string[]
  order: string[]
}

// ============================================================================
// COMPLETE ARCHITECTURE
// ============================================================================

export interface ScopeWPArchitecture {
  project: Project
  blueprint: Blueprint
  componentLibrary: ComponentLibrary
  dependencyGraph: DependencyGraph
  fileManifest: FileManifest
  changeManifest?: ChangeManifest
}