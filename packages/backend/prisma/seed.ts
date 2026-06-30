import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a default user
  const user = await prisma.user.upsert({
    where: { email: 'demo@mindgit.com' },
    update: {},
    create: {
      email: 'demo@mindgit.com',
      name: 'Demo User',
      apiKey: 'demo-api-key-12345',
    },
  });

  console.log(`✅ Created/Updated user: ${user.email}`);
  console.log(`📋 User ID: ${user.id}`);
  console.log(`🔑 API Key: ${user.apiKey}`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });