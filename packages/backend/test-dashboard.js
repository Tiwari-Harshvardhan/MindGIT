import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment
config({ path: join(__dirname, '.env') });

const API_URL = process.env.VITE_API_URL || 'http://localhost:3000/api';
const API_KEY = process.env.VITE_API_KEY || 'dev-key-123';

async function testDashboardConnection() {
  console.log('🔍 Testing Dashboard Connection...');
  console.log('===================================\n');
  
  console.log(`📡 API URL: ${API_URL}`);
  console.log(`🔑 API Key: ${API_KEY ? '***' + API_KEY.slice(-4) : 'Not set'}`);
  
  try {
    // Test 1: Health check
    console.log('\n📝 Test 1: Health check...');
    const healthResponse = await fetch('http://localhost:3000/health');
    if (healthResponse.ok) {
      const data = await healthResponse.json();
      console.log('✅ Backend is healthy');
      console.log(`📊 Version: ${data.version}`);
    } else {
      console.log('❌ Backend not responding');
    }
    
    // Test 2: API connection
    console.log('\n📝 Test 2: API connection...');
    const apiResponse = await fetch(`${API_URL}/projects`, {
      headers: {
        'X-API-Key': API_KEY,
      },
    });
    
    if (apiResponse.ok) {
      const data = await apiResponse.json();
      console.log('✅ API is accessible');
      console.log(`📊 Projects: ${data.projects?.length || 0}`);
    } else if (apiResponse.status === 401) {
      console.log('❌ API key invalid or missing');
      console.log('💡 Check VITE_API_KEY in packages/dashboard/.env');
    } else {
      console.log(`❌ API returned status: ${apiResponse.status}`);
    }
    
    console.log('\n✅ Dashboard tests complete!');
    console.log('💡 Start dashboard with: cd packages/dashboard && pnpm dev');
    
  } catch (error) {
    console.error('❌ Dashboard test failed:', error.message);
    console.error('💡 Make sure backend is running on port 3000');
    console.error('💡 Check VITE_API_URL in packages/dashboard/.env');
  }
}

testDashboardConnection();