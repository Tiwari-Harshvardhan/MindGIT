import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupAll() {
  console.log('🧹 Starting full cleanup...\n');
  
  try {
    // 1. Delete orphaned events
    const eventsResult = await prisma.event.deleteMany({
      where: { projectId: null }
    });
    console.log(`✅ Deleted ${eventsResult.count} orphaned events`);
    
    // 2. Delete orphaned decisions
    const decisionsResult = await prisma.decision.deleteMany({
      where: { projectId: null }
    });
    console.log(`✅ Deleted ${decisionsResult.count} orphaned decisions`);
    
    // 3. Get UrbanCool project
    let urbanCool = await prisma.project.findFirst({
      where: { name: 'UrbanCool' }
    });
    
    if (!urbanCool) {
      console.log('📝 UrbanCool not found, creating...');
      const users = await prisma.user.findMany();
      if (users.length === 0) {
        console.log('❌ No users found! Run: npx prisma db seed');
        return;
      }
      
      urbanCool = await prisma.project.create({
        data: {
          name: 'UrbanCool',
          userId: users[0].id,
          description: 'Urban heat prediction model',
          status: 'ACTIVE',
        },
      });
      console.log(`✅ Created UrbanCool: ${urbanCool.id}`);
    }
    
    // 4. Update any events with null projectId to use UrbanCool
    await prisma.event.updateMany({
      where: { projectId: null },
      data: { projectId: urbanCool.id }
    });
    
    // 5. Delete all other projects
    const deleteResult = await prisma.project.deleteMany({
      where: {
        id: { not: urbanCool.id }
      }
    });
    console.log(`✅ Deleted ${deleteResult.count} other projects`);
    
    // 6. Verify
    const remaining = await prisma.project.findMany();
    console.log(`\n📊 Remaining projects: ${remaining.length}`);
    remaining.forEach(p => {
      console.log(`  - ${p.name} (${p.status})`);
    });
    
    console.log('\n✅ Cleanup complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

cleanupAll();