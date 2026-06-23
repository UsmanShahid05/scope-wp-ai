/**
 * ScopeWP AI - BaseGenerator Tests
 * 
 * Test suite for BaseGenerator functionality
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { BaseGenerator } from '../base/BaseGenerator'
import { GeneratorContext } from '../types'
import { createMockContext } from './mocks/createMockContext'

/**
 * Concrete test implementation of BaseGenerator
 */
class TestGenerator extends BaseGenerator {
  constructor() {
    super('gen_test_example', '1.0.0', 'Test generator for unit tests')
  }

  protected async execute(): Promise<void> {
    if (!this.context) {
      throw new Error('Context is required')
    }

    // Add test files
    this.addFile(
      'theme/test.php',
      "<?php\n// Test PHP file\necho 'Hello World';\n",
      'php'
    )

    this.addFile('theme/test.css', '.test { color: red; }', 'css')

    this.addFile(
      'theme/test.js',
      "console.log('test');\nfunction testFunc() { return true; }",
      'js'
    )

    this.addFile('test.json', JSON.stringify({ test: true }, null, 2), 'json')
  }
}

/**
 * Test generator that adds no files
 */
class NoFilesGenerator extends BaseGenerator {
  constructor() {
    super('gen_test_nofiles', '1.0.0', 'Generator that produces no files')
  }

  protected async execute(): Promise<void> {
    // Intentionally add no files
  }
}

/**
 * Test generator that throws an error
 */
class ErrorGenerator extends BaseGenerator {
  constructor() {
    super('gen_test_error', '1.0.0', 'Generator that throws error')
  }

  protected async execute(): Promise<void> {
    throw new Error('Intentional test error')
  }
}

describe('BaseGenerator', () => {
  let context: GeneratorContext
  let generator: TestGenerator

  beforeEach(() => {
    context = createMockContext()
    generator = new TestGenerator()
  })

  describe('initialization', () => {
    it('should have correct id, version, and description', () => {
      expect(generator.id).toBe('gen_test_example')
      expect(generator.version).toBe('1.0.0')
      expect(generator.description).toBe('Test generator for unit tests')
    })

    it('should be an IGenerator', () => {
      expect(generator).toHaveProperty('generate')
      expect(typeof generator.generate).toBe('function')
    })
  })

  describe('generate', () => {
    it('should return GenerationResult', async () => {
      const result = await generator.generate(context)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('id')
      expect(result).toHaveProperty('generatorId', 'gen_test_example')
      expect(result).toHaveProperty('generatorVersion', '1.0.0')
      expect(result).toHaveProperty('status')
      expect(result).toHaveProperty('files')
      expect(result).toHaveProperty('errors')
      expect(result).toHaveProperty('warnings')
      expect(result).toHaveProperty('metadata')
    })

    it('should have success status when no errors', async () => {
      const result = await generator.generate(context)

      expect(result.status).toBe('success')
      expect(result.errors.length).toBe(0)
    })

    it('should generate files', async () => {
      const result = await generator.generate(context)

      expect(result.files.length).toBeGreaterThan(0)
      expect(result.files.length).toBe(4)
    })

    it('should generate correct file types', async () => {
      const result = await generator.generate(context)

      const types = result.files.map(f => f.type)
      expect(types).toContain('php')
      expect(types).toContain('css')
      expect(types).toContain('js')
      expect(types).toContain('json')
    })

    it('should generate files with correct paths', async () => {
      const result = await generator.generate(context)

      const paths = result.files.map(f => f.path)
      expect(paths).toContain('theme/test.php')
      expect(paths).toContain('theme/test.css')
      expect(paths).toContain('theme/test.js')
      expect(paths).toContain('test.json')
    })

    it('should track execution time', async () => {
      const result = await generator.generate(context)

      expect(result.metadata.executionTimeMs).toBeGreaterThanOrEqual(0)
    })

    it('should calculate correct file sizes', async () => {
      const result = await generator.generate(context)

      const phpFile = result.files.find(f => f.path === 'theme/test.php')
      expect(phpFile?.size).toBeGreaterThan(0)
      expect(phpFile?.size).toBe(phpFile?.content.length)
    })

    it('should calculate checksums for files', async () => {
      const result = await generator.generate(context)

      const phpFile = result.files.find(f => f.path === 'theme/test.php')
      expect(phpFile?.checksum).toBeDefined()
      expect(phpFile?.checksum.length).toBeGreaterThan(0)
      expect(phpFile?.checksum).toMatch(/^[a-f0-9]{64}$/) // SHA-256
    })

    it('should track file count in metadata', async () => {
      const result = await generator.generate(context)

      expect(result.metadata.filesGenerated).toBe(result.files.length)
      expect(result.metadata.filesGenerated).toBe(4)
    })

    it('should calculate lines of code', async () => {
      const result = await generator.generate(context)

      expect(result.metadata.linesOfCode).toBeGreaterThan(0)
    })
  })

  describe('file generation', () => {
    it('should not generate empty files', async () => {
      const result = await generator.generate(context)

      for (const file of result.files) {
        expect(file.content.length).toBeGreaterThan(0)
      }
    })

    it('should set correct file properties', async () => {
      const result = await generator.generate(context)

      for (const file of result.files) {
        expect(file).toHaveProperty('id')
        expect(file).toHaveProperty('path')
        expect(file).toHaveProperty('content')
        expect(file).toHaveProperty('type')
        expect(file).toHaveProperty('size')
        expect(file).toHaveProperty('checksum')
        expect(file).toHaveProperty('generatorVersion', '1.0.0')
        expect(file.handEdited).toBe(false)
        expect(file.locked).toBe(false)
        expect(Array.isArray(file.dependencies)).toBe(true)
      }
    })
  })

  describe('error handling', () => {
    it('should handle generation errors gracefully', async () => {
      const errorGen = new ErrorGenerator()
      const result = await errorGen.generate(context)

      expect(result.status).toBe('error')
      expect(result.errors.length).toBeGreaterThan(0)
      expect(result.errors[0].code).toBe('GENERATION_ERROR')
    })

    it('should return empty files on error', async () => {
      const errorGen = new ErrorGenerator()
      const result = await errorGen.generate(context)

      expect(result.files.length).toBe(0)
    })
  })

  describe('warnings', () => {
    it('should warn when generator produces no files', async () => {
      const noFiles = new NoFilesGenerator()
      const result = await noFiles.generate(context)

      expect(result.status).toBe('warning')
      expect(result.warnings.length).toBeGreaterThan(0)
      expect(result.warnings[0].code).toBe('NO_FILES_GENERATED')
    })

    it('should have warning status when warnings exist', async () => {
      const noFiles = new NoFilesGenerator()
      const result = await noFiles.generate(context)

      expect(result.status).toBe('warning')
    })
  })

  describe('checksum calculation', () => {
    it('should use SHA-256 for checksums', async () => {
      const result = await generator.generate(context)

      for (const file of result.files) {
        // SHA-256 checksums are 64 hex characters
        expect(file.checksum).toMatch(/^[a-f0-9]{64}$/)
      }
    })

    it('should produce consistent checksums', async () => {
      const result1 = await generator.generate(context)
      const result2 = await generator.generate(context)

      const file1 = result1.files.find(f => f.path === 'theme/test.php')
      const file2 = result2.files.find(f => f.path === 'theme/test.php')

      expect(file1?.checksum).toBe(file2?.checksum)
    })
  })

  describe('result aggregation', () => {
    it('should aggregate checksum across all files', async () => {
      const result = await generator.generate(context)

      expect(result.metadata.checksum).toBeDefined()
      expect(result.metadata.checksum.length).toBeGreaterThan(0)
      expect(result.metadata.checksum).toMatch(/^[a-f0-9]{64}$/)
    })
  })
})