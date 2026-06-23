#!/usr/bin/env node

/**
 * Component Library Validation Script
 * Validates component library against ComponentLibrarySchema
 *
 * Usage: npm run validate:components
 * Exit codes:
 *   0 = Valid
 *   1 = Invalid
 */

import fs from 'fs'
import path from 'path'
import { ComponentLibrarySchema } from '../src/lib/validation/blueprint'

const LIBRARY_PATH = path.join(process.cwd(), 'data', 'component-library.json')

function printHeader() {
  console.log('\n' + '='.repeat(80))
  console.log('ScopeWP AI - Component Library Validation (v1.0)')
  console.log('='.repeat(80) + '\n')
}

function printSuccess(data: any) {
  console.log('✅ VALIDATION PASSED\n')

  const library = data

  console.log('Library Information:')
  console.log(`  Version:        ${library.version}`)
  console.log(`  Stable:         ${library.stable ? 'Yes' : 'No'}`)
  console.log(`  Components:     ${Object.keys(library.components).length}\n`)

  console.log('Components:')
  Object.entries(library.components).forEach(([, comp]: [string, any]) => {
    console.log(`  ${comp.name} (${comp.id})`)
    console.log(`    Type:       ${comp.type}`)
    console.log(`    Stability:  ${comp.stability}`)
    console.log(`    Released:   ${comp.released}`)
    console.log(`    Variants:   ${comp.variants.length}`)
    console.log(`    ACF Fields: ${comp.wordpress.acfFieldGroup.fields.length}`)
    console.log(
      `    Dependencies: ${comp.dependencies.cptDependencies.length} CPTs, ${comp.dependencies.taxonomyDependencies.length} taxonomies`
    )
    console.log()
  })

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
  if (!fs.existsSync(LIBRARY_PATH)) {
    console.error(`❌ File not found: ${LIBRARY_PATH}`)
    console.error(`Make sure you've created data/component-library.json\n`)
    process.exit(1)
  }

  console.log(`Reading library from: ${LIBRARY_PATH}\n`)

  // Read file
  let rawData: string
  try {
    rawData = fs.readFileSync(LIBRARY_PATH, 'utf-8')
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

  console.log('Validating against ComponentLibrarySchema...\n')

  // Validate
  try {
    const result = ComponentLibrarySchema.parse(data)
    printSuccess(result)
    process.exit(0)
  } catch (error: any) {
    if (error.errors && Array.isArray(error.errors)) {
      const errors = error.errors.map((err: any) => ({
        path: err.path.join('.'),
        message: err.message,
        code: err.code,
      }))
      printError(errors)
      process.exit(1)
    } else {
      console.error(`❌ Validation error: ${error.message}\n`)
      process.exit(1)
    }
  }
}

// Run
main()