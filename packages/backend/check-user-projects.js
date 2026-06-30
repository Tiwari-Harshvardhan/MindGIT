import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  console.log('🔍 Checking database...\n');
  
  try {
    // Check users
    const users = await prisma.user.findMany();
    console.log('👤 Users:', users.length);
    for (const u of users) {
      console.log(`  - ${u.email} (${u.id})`);
      
      // Check projects for this user
      const projects = await prisma.project.findMany({
        where: { userId: u.id }
      });
      console.log(`    Projects: ${projects.length}`);
      for (const p of projects) {
        console.log(`      - ${p.name} (${p.id})`);
      }
    }
    
    // Check all projects (regardless of user)
    const allProjects = await prisma.project.findMany();
    console.log(`\n📊 Total projects in database: ${allProjects.length}`);
    for (const p of allProjects) {
      console.log(`  - ${p.name} (user: ${p.userId})`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

check();