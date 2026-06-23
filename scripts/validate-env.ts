#!/usr/bin/env ts-node

/**
 * Environment Variables Validation Script
 * 
 * Checks that all required environment variables are set before running the application.
 * This ensures the app won't crash due to missing configuration.
 */

interface EnvVar {
  name: string
  required: boolean
  description: string
  example: string
}

const envVars: EnvVar[] = [
  // Database
  {
    name: 'DATABASE_URL',
    required: true,
    description: 'PostgreSQL database connection string',
    example: 'postgresql://user:password@localhost:5432/scope_wp_ai',
  },
  // Clerk Authentication (required for production, optional for Batch 1)
  {
    name: 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    required: false, // Optional for development in Batch 1-2
    description: 'Clerk public API key',
    example: 'pk_test_xxxxxxxxxxxxxxxxxxxxx',
  },
  {
    name: 'CLERK_SECRET_KEY',
    required: false, // Optional for development in Batch 1-2
    description: 'Clerk secret API key',
    example: 'sk_test_xxxxxxxxxxxxxxxxxxxxx',
  },
  // Sentry (optional for Batch 1)
  {
    name: 'SENTRY_DSN',
    required: false,
    description: 'Sentry error tracking DSN',
    example: 'https://xxxxx@sentry.io/123456',
  },
  // Application
  {
    name: 'NEXT_PUBLIC_APP_URL',
    required: true,
    description: 'Application URL',
    example: 'http://localhost:3000',
  },
  {
    name: 'NODE_ENV',
    required: true,
    description: 'Environment (development, production, test)',
    example: 'development',
  },
]

function validateEnv(): boolean {
  console.log('🔍 Validating environment variables...\n')

  let isValid = true
  const missing: string[] = []
  const present: string[] = []

  envVars.forEach((envVar) => {
    const value = process.env[envVar.name]

    if (!value) {
      if (envVar.required) {
        console.log(`❌ MISSING (REQUIRED): ${envVar.name}`)
        console.log(`   Description: ${envVar.description}`)
        console.log(`   Example: ${envVar.example}\n`)
        missing.push(envVar.name)
        isValid = false
      } else {
        console.log(`⚠️  MISSING (OPTIONAL): ${envVar.name}`)
        console.log(`   Description: ${envVar.description}`)
        console.log(`   Example: ${envVar.example}\n`)
      }
    } else {
      // Don't log sensitive values, just confirm presence
      const isSecret =
        envVar.name.includes('SECRET') ||
        envVar.name.includes('KEY') ||
        envVar.name.includes('PASSWORD')
      const displayValue = isSecret ? '[SET]' : value
      console.log(`✅ ${envVar.name}: ${displayValue}`)
      present.push(envVar.name)
    }
  })

  console.log('\n' + '='.repeat(60))
  console.log('📊 Summary:')
  console.log(`   Present: ${present.length}`)
  console.log(`   Missing (required): ${missing.length}`)

  if (missing.length > 0) {
    console.log('\n⚠️  Missing required variables:')
    missing.forEach((m) => console.log(`   - ${m}`))
    console.log(
      '\n💡 Tip: Copy .env.example to .env.local and fill in the values.'
    )
  }

  console.log('='.repeat(60) + '\n')

  return isValid
}

// Run validation
const isValid = validateEnv()

if (!isValid) {
  console.log('❌ Environment validation failed!')
  process.exit(1)
} else {
  console.log('✅ All required environment variables are set!')
  process.exit(0)
}