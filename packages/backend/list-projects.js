import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listProjects() {
  try {
    const projects = await prisma.project.findMany();
    console.log('📊 Projects:', projects.length);
    projects.forEach(p => {
      console.log(`  - ${p.name} (${p.id})`);
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

listProjects();