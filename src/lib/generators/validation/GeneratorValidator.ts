/**
 * ScopeWP AI - Generator Validator
 * 
 * Validates generator output and input
 */

import { GeneratedFile, GeneratorLogger } from '../types'

export class GeneratorValidator {
  private logger: GeneratorLogger

  constructor(logger: GeneratorLogger) {
    this.logger = logger
  }

  /**
   * Validate file path
   * Allows safe WordPress relative paths, rejects unsafe absolute paths
   */
  validateFilePath(path: string): boolean {
    if (!path || typeof path !== 'string') {
      this.logger.error('Invalid file path: empty or not string')
      return false
    }

    // Check for invalid characters
    if (/[<>:"|?*]/.test(path)) {
      this.logger.error(`Invalid file path: contains illegal characters: ${path}`)
      return false
    }

    // Reject absolute system paths
    if (path.startsWith('/') && !path.startsWith('/')) {
      // Allow relative paths like theme/file.php, not absolute /etc/passwd
      if (path.match(/^\/(?:etc|var|tmp|usr|bin|sbin|dev|sys|proc|root)/)) {
        this.logger.error(`Invalid file path: unsafe system path: ${path}`)
        return false
      }
    }

    // Reject Windows absolute paths
    if (/^[A-Z]:/i.test(path)) {
      this.logger.error(`Invalid file path: Windows absolute path: ${path}`)
      return false
    }

    // Reject path traversal attempts
    if (path.includes('..')) {
      this.logger.error(`Invalid file path: path traversal attempt: ${path}`)
      return false
    }

    // Allow:
    // - theme/functions.php
    // - plugin/includes/cpt.php
    // - acf-json/group_hero.json
    // - template-parts/hero.php
    // - assets/css/style.css

    const safePatterns = [
      /^theme\//,
      /^plugin\//,
      /^acf-json\//,
      /^template-parts\//,
      /^assets\//,
      /^wp-content\//,
      /^includes\//,
    ]

    const isAllowed = safePatterns.some(pattern => pattern.test(path))

    if (!isAllowed) {
      this.logger.warn(`File path may be in unexpected location: ${path}`)
    }

    return true
  }

  /**
   * Validate PHP file
   */
  validatePHPFile(content: string): boolean {
    // Must have opening tag
    if (!content.includes('<?php')) {
      this.logger.warn('PHP file missing opening tag')
      return false
    }

    // Check for balanced braces
    const openBraces = (content.match(/{/g) || []).length
    const closeBraces = (content.match(/}/g) || []).length

    if (openBraces !== closeBraces) {
      this.logger.warn(
        `PHP file has unbalanced braces: { = ${openBraces}, } = ${closeBraces}`
      )
    }

    // Check for balanced parentheses
    const openParens = (content.match(/\(/g) || []).length
    const closeParens = (content.match(/\)/g) || []).length

    if (openParens !== closeParens) {
      this.logger.warn(
        `PHP file has unbalanced parentheses: ( = ${openParens}, ) = ${closeParens}`
      )
    }

    return true
  }

  /**
   * Validate CSS file
   */
  validateCSSFile(content: string): boolean {
    // Check for balanced braces
    const openBraces = (content.match(/{/g) || []).length
    const closeBraces = (content.match(/}/g) || []).length

    if (openBraces !== closeBraces) {
      this.logger.warn(
        `CSS file has unbalanced braces: { = ${openBraces}, } = ${closeBraces}`
      )
      return false
    }

    return true
  }

  /**
   * Validate JavaScript file
   */
  validateJSFile(content: string): boolean {
    // Check for balanced braces
    const openBraces = (content.match(/{/g) || []).length
    const closeBraces = (content.match(/}/g) || []).length

    if (openBraces !== closeBraces) {
      this.logger.warn(
        `JS file has unbalanced braces: { = ${openBraces}, } = ${closeBraces}`
      )
    }

    // Check for balanced parentheses
    const openParens = (content.match(/\(/g) || []).length
    const closeParens = (content.match(/\)/g) || []).length

    if (openParens !== closeParens) {
      this.logger.warn(
        `JS file has unbalanced parentheses: ( = ${openParens}, ) = ${closeParens}`
      )
      return false
    }

    return true
  }

  /**
   * Validate JSON file
   */
  validateJSONFile(content: string): boolean {
    try {
      JSON.parse(content)
      return true
    } catch (error) {
      this.logger.error(
        `Invalid JSON file: ${error instanceof Error ? error.message : String(error)}`
      )
      return false
    }
  }

  /**
   * Validate file by type
   */
  validateFile(file: GeneratedFile): boolean {
    let valid = true

    // Validate path
    if (!this.validateFilePath(file.path)) {
      valid = false
    }

    // Validate content by type
    switch (file.type) {
      case 'php':
        if (!this.validatePHPFile(file.content)) {
          valid = false
        }
        break
      case 'css':
        if (!this.validateCSSFile(file.content)) {
          valid = false
        }
        break
      case 'js':
        if (!this.validateJSFile(file.content)) {
          valid = false
        }
        break
      case 'json':
        if (!this.validateJSONFile(file.content)) {
          valid = false
        }
        break
      case 'text':
        // Text files don't need special validation
        break
    }

    return valid
  }

  /**
   * Check for duplicate files
   */
  checkDuplicates(files: GeneratedFile[]): boolean {
    const paths = new Set<string>()
    let hasDuplicates = false

    for (const file of files) {
      if (paths.has(file.path)) {
        this.logger.error(`Duplicate file path: ${file.path}`)
        hasDuplicates = true
      }
      paths.add(file.path)
    }

    return !hasDuplicates
  }
}