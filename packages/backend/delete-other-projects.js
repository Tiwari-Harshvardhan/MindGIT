import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteOtherProjects() {
  try {
    // First, get the UrbanCool project
    const urbanCool = await prisma.project.findFirst({
      where: { name: 'UrbanCool' }
    });
    
    if (!urbanCool) {
      console.log('❌ UrbanCool project not found!');
      return;
    }
    
    console.log(`✅ Keeping: ${urbanCool.name} (${urbanCool.id})`);
    
    // Delete all other projects
    const result = await prisma.project.deleteMany({
      where: {
        id: { not: urbanCool.id }
      }
    });
    
    console.log(`✅ Deleted ${result.count} other projects`);
    
    // Update any orphaned events to use UrbanCool
    const eventsResult = await prisma.event.updateMany({
      where: { projectId: null },
      data: { projectId: urbanCool.id }
    });
    console.log(`✅ Updated ${eventsResult.count} events to use UrbanCool`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

deleteOtherProjects();