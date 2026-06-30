import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupProjects() {
  try {
    console.log('🧹 Cleaning up duplicate projects...\n');

    // Find all UrbanCool projects
    const projects = await prisma.project.findMany({
      where: { name: 'UrbanCool' }
    });

    console.log(`📊 Found ${projects.length} UrbanCool projects`);

    if (projects.length > 1) {
      // Keep the first one, delete the rest
      const keep = projects[0];
      const deleteIds = projects.slice(1).map(p => p.id);
      
      console.log(`✅ Keeping: ${keep.name} (${keep.id})`);
      console.log(`🗑️ Deleting: ${deleteIds.length} duplicates`);
      
      for (const id of deleteIds) {
        // First delete decisions
        await prisma.decision.deleteMany({
          where: { projectId: id }
        });
        console.log(`  ✅ Deleted decisions for project ${id}`);
        
        // Then delete events
        await prisma.event.deleteMany({
          where: { projectId: id }
        });
        console.log(`  ✅ Deleted events for project ${id}`);
        
        // Then delete snapshots
        await prisma.snapshot.deleteMany({
          where: { projectId: id }
        });
        console.log(`  ✅ Deleted snapshots for project ${id}`);
        
        // Then delete intentions
        await prisma.intention.deleteMany({
          where: { projectId: id }
        });
        console.log(`  ✅ Deleted intentions for project ${id}`);
        
        // Then delete conversations
        await prisma.conversation.deleteMany({
          where: { projectId: id }
        });
        console.log(`  ✅ Deleted conversations for project ${id}`);
      }
      
      // Finally delete the projects
      const result = await prisma.project.deleteMany({
        where: { id: { in: deleteIds } }
      });
      
      console.log(`✅ Deleted ${result.count} duplicate projects`);
    } else {
      console.log('✅ No duplicate UrbanCool projects found');
    }

    // Also delete any "Recents" or "Test Event" projects if they exist
    const genericProjects = await prisma.project.findMany({
      where: {
        name: { in: ['Recents', 'Test Event', 'General', 'Untitled'] }
      }
    });
    
    if (genericProjects.length > 0) {
      console.log(`\n🗑️ Found ${genericProjects.length} generic projects to clean up`);
      const ids = genericProjects.map(p => p.id);
      
      for (const id of ids) {
        await prisma.decision.deleteMany({ where: { projectId: id } });
        await prisma.event.deleteMany({ where: { projectId: id } });
        await prisma.snapshot.deleteMany({ where: { projectId: id } });
        await prisma.intention.deleteMany({ where: { projectId: id } });
        await prisma.conversation.deleteMany({ where: { projectId: id } });
      }
      
      await prisma.project.deleteMany({
        where: { id: { in: ids } }
      });
      console.log(`✅ Deleted ${genericProjects.length} generic projects`);
    }

    // Show remaining projects
    const remaining = await prisma.project.findMany();
    console.log('\n📊 Remaining projects:');
    remaining.forEach(p => {
      console.log(`  - ${p.name} (${p.status})`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupProjects();