import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data (development only)
  console.log('🧹 Clearing existing data...')
  await prisma.generation.deleteMany()
  await prisma.projectFile.deleteMany()
  await prisma.blueprint.deleteMany()
  await prisma.project.deleteMany()
  await prisma.apiUsage.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.apiKey.deleteMany()
  await prisma.user.deleteMany()

  // Create test user
  console.log('👤 Creating test user...')
  const testUser = await prisma.user.create({
    data: {
      id: 'user_test_001',
      clerkId: 'clerk_test_001',
      email: 'test@scopewp.ai',
      name: 'Test User',
    },
  })
  console.log(`✅ Created user: ${testUser.email}`)

  // Create test subscription
  console.log('💳 Creating test subscription...')
  const testSubscription = await prisma.subscription.create({
    data: {
      userId: testUser.id,
      plan: 'free',
      status: 'active',
    },
  })
  console.log(`✅ Created subscription: ${testSubscription.plan}`)

  // Create test API key
  console.log('🔑 Creating test API key...')
  await prisma.apiKey.create({
    data: {
      userId: testUser.id,
      key: 'sk_test_' + Math.random().toString(36).substring(2, 15),
    },
  })
  console.log(`✅ Created API key`)

  // Create test project
  console.log('📁 Creating test project...')
  const testProject = await prisma.project.create({
    data: {
      userId: testUser.id,
      name: 'Business Website',
      description: 'A professional business website with blog and contact form',
      websiteType: 'business',
    },
  })
  console.log(`✅ Created project: ${testProject.name}`)

  // Create test blueprint
  console.log('📋 Creating test blueprint...')
  const blueprintData = {
    pages: [
      {
        id: 'page_home',
        name: 'Home',
        sections: [
          { type: 'hero', title: 'Welcome to Our Business' },
          { type: 'services', items: 3 },
          { type: 'cta', text: 'Get Started Today' },
        ],
      },
      {
        id: 'page_about',
        name: 'About',
        sections: [
          { type: 'content', title: 'Our Story' },
          { type: 'team', members: 5 },
        ],
      },
      {
        id: 'page_contact',
        name: 'Contact',
        sections: [
          { type: 'contact_form', fields: ['name', 'email', 'message'] },
        ],
      },
    ],
    components: ['hero', 'services', 'cta', 'contact_form'],
    metadata: {
      createdBy: 'test@scopewp.ai',
      createdAt: new Date().toISOString(),
    },
  }

  const testBlueprint = await prisma.blueprint.create({
    data: {
      projectId: testProject.id,
      blueprintJson: blueprintData,
    },
  })

  const pages = (testBlueprint.blueprintJson as any).pages
  console.log(`✅ Created blueprint with ${pages.length} pages`)

  // Update project with blueprint reference
  await prisma.project.update({
    where: { id: testProject.id },
    data: { currentBlueprintId: testBlueprint.id },
  })

  // Create test API usage
  console.log('📊 Creating test API usage...')
  const testApiUsage = await prisma.apiUsage.create({
    data: {
      userId: testUser.id,
      tokensUsed: 1250,
      cost: 0.02,
    },
  })
  console.log(`✅ Created API usage: ${testApiUsage.tokensUsed} tokens`)

  // Create test generation
  console.log('🚀 Creating test generation...')
  const testGeneration = await prisma.generation.create({
    data: {
      projectId: testProject.id,
      blueprintId: testBlueprint.id,
      status: 'success',
    },
  })
  console.log(`✅ Created generation: ${testGeneration.status}`)

  console.log('✨ Database seed completed successfully!')
  console.log('\n📊 Seed Summary:')
  console.log(`  - Users: 1`)
  console.log(`  - Projects: 1`)
  console.log(`  - Blueprints: 1`)
  console.log(`  - API Usage: 1`)
  console.log(`  - Subscriptions: 1`)
  console.log(`  - Generations: 1`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed error:', e)
    await prisma.$disconnect()
    process.exit(1)
  })