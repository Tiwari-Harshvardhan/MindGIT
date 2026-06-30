import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const events = await prisma.event.findMany({
    take: 5,
    include: { project: true }
  });
  
  console.log('📊 Events found:', events.length);
  for (const e of events) {
    console.log(`  userId: ${e.userId}, project: ${e.project?.name || 'None'}, projectId: ${e.projectId}`);
  }
  
  await prisma.$disconnect();
}

check();