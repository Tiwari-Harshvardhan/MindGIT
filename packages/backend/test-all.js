import { PrismaClient } from '@prisma/client';
import { openai, isOpenRouterConfigured } from './src/config/openrouter.js';
import { config } from './src/config/index.js';

const prisma = new PrismaClient();

async function runAllTests() {
  console.log('🧪 Running All Tests');
  console.log('====================\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test 1: Environment
  console.log('📝 Test 1: Environment Variables');
  console.log(`   - NODE_ENV: ${config.nodeEnv}`);
  console.log(`   - PORT: ${config.port}`);
  console.log(`   - API Key: ${config.apiKey ? '✅ Set' : '❌ Missing'}`);
  console.log(`   - OpenRouter: ${isOpenRouterConfigured() ? '✅ Configured' : '❌ Not configured'}`);
  if (isOpenRouterConfigured()) passed++; else failed++;
  console.log('');
  
  // Test 2: Database
  console.log('📝 Test 2: Database Connection');
  try {
    const result = await prisma.$queryRaw`SELECT NOW() as time`;
    console.log(`   ✅ Connected - Time: ${result[0].time}`);
    passed++;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    failed++;
  }
  console.log('');
  
  // Test 3: Database Tables
  console.log('📝 Test 3: Database Tables');
  try {
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    const tableNames = tables.map(t => t.table_name);
    const requiredTables = ['User', 'Project', 'Conversation', 'Event', 'Decision', 'Snapshot', 'Intention'];
    const found = requiredTables.filter(t => tableNames.includes(t));
    const missing = requiredTables.filter(t => !tableNames.includes(t));
    
    if (missing.length === 0) {
      console.log(`   ✅ All tables found: ${found.join(', ')}`);
      passed++;
    } else {
      console.log(`   ⚠️ Missing tables: ${missing.join(', ')}`);
      console.log('   💡 Run: npx prisma db push');
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    failed++;
  }
  console.log('');
  
  // Test 4: AI Connection (only if configured)
  if (isOpenRouterConfigured()) {
    console.log('📝 Test 4: AI Connection');
    try {
      const response = await openai.chat.completions.create({
        model: 'deepseek/deepseek-v4-flash:free',
        messages: [{ role: 'user', content: 'Say OK' }],
        max_tokens: 5,
      });
      console.log(`   ✅ AI Response: ${response.choices[0]?.message?.content || 'OK'}`);
      passed++;
    } catch (error) {
      console.log(`   ❌ Failed: ${error.message}`);
      failed++;
    }
    console.log('');
  }
  
  // Test 5: API Endpoints
  console.log('📝 Test 5: API Endpoints');
  try {
    const health = await fetch('http://localhost:3000/health');
    if (health.ok) {
      const data = await health.json();
      console.log(`   ✅ Health: ${data.status}`);
      passed++;
    } else {
      console.log(`   ❌ Health: ${health.status}`);
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.message}`);
    console.log('   💡 Make sure backend is running: pnpm dev');
    failed++;
  }
  console.log('');
  
  // Summary
  console.log('📊 Test Summary');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Total: ${passed + failed}`);
  console.log('');
  
  if (failed === 0) {
    console.log('🎉 All tests passed! Everything is working!');
  } else {
    console.log('⚠️  Some tests failed. Check the output above for details.');
  }
  
  await prisma.$disconnect();
}

runAllTests();