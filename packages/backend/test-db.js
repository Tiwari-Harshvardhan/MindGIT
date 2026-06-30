import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...');
  
  try {
    // Test 1: Simple query
    const result = await prisma.$queryRaw`SELECT NOW() as current_time, 'Connected!' as status`;
    console.log('✅ Database connected successfully!');
    console.log('📊 Time:', result[0].current_time);
    console.log('📊 Status:', result[0].status);
    
    // Test 2: Check tables
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    console.log('📊 Tables found:', tables.map(t => t.table_name).join(', '));
    
    // Test 3: Count users
    const userCount = await prisma.user.count();
    console.log('📊 Users in database:', userCount);
    
    console.log('\n✅ All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.error('💡 Check your DATABASE_URL in .env file');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();