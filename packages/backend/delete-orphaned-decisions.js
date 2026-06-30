import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteOrphanedDecisions() {
  try {
    const result = await prisma.decision.deleteMany({
      where: { projectId: null }
    });
    console.log('✅ Deleted decisions:', result.count);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

deleteOrphanedDecisions();