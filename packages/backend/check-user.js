import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUser() {
  try {
    const users = await prisma.user.findMany();
    console.log('📊 Users found:', users.length);
    if (users.length > 0) {
      users.forEach(u => {
        console.log(`  - ${u.name} (${u.email})`);
        console.log(`    ID: ${u.id}`);
        console.log(`    API Key: ${u.apiKey}`);
      });
    } else {
      console.log('❌ No users found! Run: npx prisma db seed');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();