import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkEvents() {
  try {
    console.log('🔍 Checking for captured events...\n');
    
    // Check events
    const events = await prisma.event.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { project: true }
    });
    
    console.log(`📊 Events found: ${events.length}`);
    
    if (events.length === 0) {
      console.log('❌ No events found in database.');
      console.log('💡 Send a message in ChatGPT and wait a few seconds.');
    } else {
      console.log('\n📝 Recent events:');
      events.forEach((e, i) => {
        console.log(`  ${i + 1}. ${e.content?.substring(0, 50)}...`);
        console.log(`     Type: ${e.type}`);
        console.log(`     Project: ${e.project?.name || 'None'}`);
        console.log(`     Created: ${e.createdAt}`);
        console.log('');
      });
    }
    
    // Check projects
    const projects = await prisma.project.findMany();
    console.log(`📊 Projects found: ${projects.length}`);
    projects.forEach(p => {
      console.log(`  - ${p.name} (${p.status})`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkEvents();