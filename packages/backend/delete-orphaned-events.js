import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteOrphanedEvents() {
  try {
    const result = await prisma.event.deleteMany({
      where: { projectId: null }
    });
    console.log('✅ Deleted events:', result.count);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

deleteOrphanedEvents();