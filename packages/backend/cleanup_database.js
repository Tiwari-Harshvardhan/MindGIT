import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
  console.log('🧹 Cleaning up database...\n');
  
  try {
    // First, find any events with null projectId and delete them
    console.log('📝 Cleaning orphaned events...');
    const orphanedEvents = await prisma.event.findMany({
      where: { projectId: null }
    });
    
    if (orphanedEvents.length > 0) {
      console.log(`  Found ${orphanedEvents.length} orphaned events, deleting...`);
      await prisma.event.deleteMany({
        where: { projectId: null }
      });
    }
    
    // Also clean orphaned decisions
    const orphanedDecisions = await prisma.decision.findMany({
      where: { projectId: null }
    });
    
    if (orphanedDecisions.length > 0) {
      console.log(`  Found ${orphanedDecisions.length} orphaned decisions, deleting...`);
      await prisma.decision.deleteMany({
        where: { projectId: null }
      });
    }
    
    // Get all projects
    const allProjects = await prisma.project.findMany({
      include: {
        events: true,
        decisions: true,
        snapshots: true,
        conversations: true,
        intentions: true
      }
    });
    
    console.log(`\n📊 Found ${allProjects.length} projects`);
    
    // Find the real UrbanCool project
    const urbanCool = allProjects.find(p => 
      p.name === 'UrbanCool' && p.description?.includes('Urban heat prediction model')
    );
    
    if (!urbanCool) {
      console.log('❌ No UrbanCool project found! Creating one...');
      // Create UrbanCool project
      const users = await prisma.user.findMany();
      if (users.length === 0) {
        console.log('❌ No users found! Run: npx prisma db seed');
        return;
      }
      
      const newProject = await prisma.project.create({
        data: {
          name: 'UrbanCool',
          userId: users[0].id,
          description: 'Urban heat prediction model',
          status: 'ACTIVE',
        },
      });
      console.log(`✅ Created UrbanCool project: ${newProject.id}`);
      
      // Update all events without project to use this project
      await prisma.event.updateMany({
        where: { projectId: null },
        data: { projectId: newProject.id }
      });
      
      console.log('✅ Cleanup complete!');
      await prisma.$disconnect();
      return;
    }
    
    console.log(`✅ Keeping: ${urbanCool.name} (${urbanCool.id})`);
    
    // Update all events without project to use UrbanCool
    await prisma.event.updateMany({
      where: { projectId: null },
      data: { projectId: urbanCool.id }
    });
    
    await prisma.decision.updateMany({
      where: { projectId: null },
      data: { projectId: urbanCool.id }
    });
    
    // Delete all other projects
    const toDelete = allProjects.filter(p => p.id !== urbanCool.id);
    console.log(`🗑️ Deleting ${toDelete.length} projects...`);
    
    for (const p of toDelete) {
      console.log(`  Deleting: ${p.name}`);
      
      // Delete related data
      await prisma.decision.deleteMany({ where: { projectId: p.id } });
      await prisma.event.deleteMany({ where: { projectId: p.id } });
      await prisma.snapshot.deleteMany({ where: { projectId: p.id } });
      await prisma.intention.deleteMany({ where: { projectId: p.id } });
      await prisma.conversation.deleteMany({ where: { projectId: p.id } });
      await prisma.project.delete({ where: { id: p.id } });
    }
    
    // Also delete any remaining projects with weird names
    const remaining = await prisma.project.findMany();
    console.log(`\n📊 Remaining projects: ${remaining.length}`);
    remaining.forEach(p => {
      console.log(`  - ${p.name} (${p.status})`);
    });
    
    console.log('\n✅ Cleanup complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

cleanup();