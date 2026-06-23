#!/usr/bin/env node

/**
 * Blueprint Validation Script
 * Validates example blueprint against ScopeWP AI Architecture v1.0 schema
 *
 * Usage: npm run validate:blueprint
 * Exit codes:
 *   0 = Valid
 *   1 = Invalid
 */

import fs from 'fs'
import path from 'path'
import { validateArchitecture } from '../src/lib/validation/blueprint'

const BLUEPRINT_PATH = path.join(process.cwd(), 'data', 'example-blueprint.json')

function printHeader() {
  console.log('\n' + '='.repeat(80))
  console.log('ScopeWP AI - Blueprint Validation (v1.0)')
  console.log('='.repeat(80) + '\n')
}

function printSuccess(data: any) {
  console.log('✅ VALIDATION PASSED\n')

  const blueprint = data.blueprint
  const project = data.project

  console.log('Project Information:')
  console.log(`  Project ID:     ${project.id}`)
  console.log(`  Project Name:   ${project.metadata.name}`)
  console.log(`  Status:         ${project.metadata.status}`)
  console.log(`  Owner:          ${project.metadata.owner.name} <${project.metadata.owner.email}>`)
  console.log(`  Scope Type:     ${project.scope.sourceType}`)
  console.log(`  Sources:        ${project.scope.sources.length} source(s)\n`)

  console.log('Blueprint Information:')
  console.log(`  Blueprint ID:   ${blueprint.id}`)
  console.log(`  Version:        ${blueprint.version}`)
  console.log(`  Schema:         ${blueprint.metadata.schema_version}`)
  console.log(`  Created By:     ${blueprint.metadata.createdBy}`)
  console.log(`  Created At:     ${blueprint.metadata.createdAt}\n`)

  console.log('Site Configuration:')
  console.log(`  Site Name:      ${blueprint.site.name}`)
  console.log(`  Domain:         ${blueprint.site.domain}`)
  console.log(`  Tagline:        ${blueprint.site.tagline}\n`)

  console.log('WordPress Configuration:')
  console.log(`  Theme:          ${blueprint.wordpress.theme.name} v${blueprint.wordpress.theme.version}`)
  console.log(`  Plugin:         ${blueprint.wordpress.plugin.name} v${blueprint.wordpress.plugin.version}`)
  console.log(`  WP Version:     ${blueprint.wordpress.theme.requiredWpVersion}+`)
  console.log(`  PHP Version:    ${blueprint.wordpress.theme.requiredPhpVersion}+`)
  console.log(`  ACF Version:    ${blueprint.wordpress.acf.version}\n`)

  console.log('Content Model:')
  console.log(`  Custom Post Types:  ${Object.keys(blueprint.contentModel.customPostTypes).length}`)
  Object.entries(blueprint.contentModel.customPostTypes).forEach(([key, cpt]: [string, any]) => {
    console.log(`    - ${cpt.singular} (${key})`)
  })
  console.log(`  Taxonomies:         ${Object.keys(blueprint.contentModel.taxonomies).length}`)
  Object.entries(blueprint.contentModel.taxonomies).forEach(([key, tax]: [string, any]) => {
    console.log(`    - ${tax.singular} (${key})`)
  })
  console.log(`  ACF Field Groups:   ${Object.keys(blueprint.contentModel.acfFieldGroups).length}\n`)

  console.log('Pages & Templates:')
  console.log(`  Pages:              ${Object.keys(blueprint.pages).length}`)
  Object.entries(blueprint.pages).forEach(([key, page]: [string, any]) => {
    console.log(`    - ${page.name} (${key}) - ${page.sections.length} sections`)
  })
  console.log(`  Templates:          ${Object.keys(blueprint.templates).length}\n`)

  console.log('Components:')
  console.log(`  Referenced:         ${Object.keys(blueprint.components).length}`)
  Object.entries(blueprint.components).forEach(([, comp]: [string, any]) => {
    console.log(`    - ${comp.name} (${comp.type})`)
  })
  console.log()

  console.log('Design System:')
  console.log(`  Colors:             ${Object.keys(blueprint.designSystem.colors).length}`)
  Object.entries(blueprint.designSystem.colors).forEach(([, color]: [string, any]) => {
    console.log(`    - ${color.name} (${color.hex})`)
  })
  console.log(`  Breakpoints:        ${Object.keys(blueprint.designSystem.breakpoints).length}`)
  console.log(`  Font Families:      ${Object.keys(blueprint.designSystem.typography.fontFamilies).length}\n`)

  console.log('Validation Results:')
  console.log(`  Status:             ${blueprint.validation.isValid ? 'VALID' : 'INVALID'}`)
  console.log(`  Errors:             ${blueprint.validation.errors.length}`)
  console.log(`  Warnings:           ${blueprint.validation.warnings.length}`)
  console.log(`  Completeness:       ${(blueprint.validation.completeness.overall * 100).toFixed(1)}%`)
  console.log(`    - Content:        ${(blueprint.validation.completeness.content * 100).toFixed(1)}%`)
  console.log(`    - Structure:      ${(blueprint.validation.completeness.structure * 100).toFixed(1)}%`)
  console.log(`    - Styling:        ${(blueprint.validation.completeness.styling * 100).toFixed(1)}%`)
  console.log(`    - Generation:     ${(blueprint.validation.completeness.generation * 100).toFixed(1)}%\n`)

  console.log('='.repeat(80))
  console.log('✅ All validation checks passed!')
  console.log('='.repeat(80) + '\n')
}

function printError(errors: any[]) {
  console.log('❌ VALIDATION FAILED\n')

  console.log('Zod Validation Errors:\n')

  errors.forEach((err, index) => {
    console.log(`Error ${index + 1}:`)
    console.log(`  Path:    ${err.path || '(root)'}`)
    console.log(`  Code:    ${err.code}`)
    console.log(`  Message: ${err.message}`)
    console.log()
  })

  console.log('='.repeat(80))
  console.log('❌ Validation failed. See errors above.')
  console.log('='.repeat(80) + '\n')
}

function main() {
  printHeader()

  // Check if file exists
  if (!fs.existsSync(BLUEPRINT_PATH)) {
    console.error(`❌ File not found: ${BLUEPRINT_PATH}`)
    console.error(`Make sure you've created data/example-blueprint.json\n`)
    process.exit(1)
  }

  console.log(`Reading blueprint from: ${BLUEPRINT_PATH}\n`)

  // Read file
  let rawData: string
  try {
    rawData = fs.readFileSync(BLUEPRINT_PATH, 'utf-8')
  } catch (error) {
    console.error(`❌ Failed to read file: ${error}\n`)
    process.exit(1)
  }

  // Parse JSON
  let data: any
  try {
    data = JSON.parse(rawData)
  } catch (error) {
    console.error(`❌ Invalid JSON: ${error}\n`)
    process.exit(1)
  }

  console.log('Validating against ScopeWP AI Architecture v1.0 schema...\n')

  // Validate
  const result = validateArchitecture(data)

  if (result.valid) {
    printSuccess(result.data)
    process.exit(0)
  } else {
    printError(result.errors)
    process.exit(1)
  }
}

// Run
main()