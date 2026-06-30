const API_URL = 'http://localhost:3000/api';
const API_KEY = 'joJlNcStsmP5h0u8B1GFDbvq4HUzQEIX';

async function testAPI() {
  console.log('🔍 Testing Backend API...');
  console.log('====================================\n');
  
  // Test 1: Health Check
  console.log('📡 Test 1: Health Check');
  try {
    const response = await fetch('http://localhost:3000/health');
    const data = await response.json();
    if (response.ok) {
      console.log('✅ Health check - Success');
      console.log('📊 Response:', JSON.stringify(data));
    } else {
      console.log('❌ Health check - Failed:', data);
    }
  } catch (error) {
    console.log('❌ Health check - Error:', error.message);
  }
  
  console.log('\n📡 Test 2: Projects API');
  try {
    const response = await fetch(`${API_URL}/projects`, {
      headers: {
        'X-API-Key': API_KEY,
      },
    });
    const data = await response.json();
    if (response.ok) {
      console.log('✅ Projects API - Success');
      console.log('📊 Projects found:', data.projects?.length || 0);
      if (data.projects && data.projects.length > 0) {
        console.log('📊 First project:', data.projects[0].name);
      }
    } else {
      console.log('❌ Projects API - Failed:', data.error || response.status);
    }
  } catch (error) {
    console.log('❌ Projects API - Error:', error.message);
    console.log('💡 Make sure backend is running: cd packages/backend && pnpm dev');
  }
  
  console.log('\n====================================');
  console.log('✅ API tests complete!');
}

testAPI();