import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testProjects() {
  console.log('🔍 Testing Projects API...\n');
  
  try {
    // Check database directly
    const allProjects = await prisma.project.findMany();
    console.log('📊 All projects in database:', allProjects.length);
    allProjects.forEach(p => {
      console.log(`  - ${p.name} (${p.id}) user: ${p.userId}`);
    });
    
    // Check if there's a user
    const users = await prisma.user.findMany();
    console.log('\n👤 Users in database:', users.length);
    users.forEach(u => {
      console.log(`  - ${u.name} (${u.id}) API Key: ${u.apiKey}`);
    });
    
    // Simulate the API call
    if (users.length > 0) {
      const userProjects = await prisma.project.findMany({
        where: { userId: users[0].id },
        orderBy: { updatedAt: 'desc' },
      });
      console.log('\n📊 Projects for user:', users[0].name);
      userProjects.forEach(p => {
        console.log(`  - ${p.name} (${p.status})`);
      });
    } else {
      console.log('\n⚠️ No users found! Run: npx prisma db seed');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testProjects();