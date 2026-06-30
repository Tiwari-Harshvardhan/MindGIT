import { config } from './src/config/index.js';

const API_URL = 'http://localhost:3000/api';
const API_KEY = config.apiKey || 'dev-key-123';

async function testFullStack() {
  console.log('🔍 Testing Full Stack Integration...');
  console.log('====================================\n');
  
  // Test 1: Create a test event
  console.log('📝 Test 1: Sending event to backend...');
  
  const testEvent = {
    platform: 'chatgpt',
    threadTitle: 'Test Conversation',
    messages: [
      {
        role: 'user',
        content: 'We should use monthly aggregation for the heat model because daily data is too noisy.',
        timestamp: new Date().toISOString(),
      },
      {
        role: 'assistant',
        content: 'I agree. Monthly aggregation will smooth out the noise and make patterns clearer.',
        timestamp: new Date().toISOString(),
      },
    ],
    metadata: {
      project: 'UrbanCool',
      conversationId: 'test-123',
      model: 'GPT-4',
    },
    url: 'https://chat.openai.com/test',
    title: 'Test Chat',
    timestamp: new Date().toISOString(),
  };
  
  try {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'GET',
      headers: {
        'X-API-Key': API_KEY,
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Backend is reachable');
      console.log(`📊 Found ${data.projects?.length || 0} projects`);
      
      // Create a test project if none exist
      if (data.projects?.length === 0) {
        console.log('📝 Creating test project...');
        const createResponse = await fetch(`${API_URL}/projects`, {
          method: 'POST',
          headers: {
            'X-API-Key': API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: 'Test Project',
            description: 'Created by integration test',
          }),
        });
        
        if (createResponse.ok) {
          console.log('✅ Test project created');
        }
      }
      
      // Test event processing
      console.log('\n📝 Test 2: Processing conversation...');
      const processResponse = await fetch(`${API_URL}/projects/${data.projects?.[0]?.id || 'test'}/process`, {
        method: 'POST',
        headers: {
          'X-API-Key': API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: testEvent,
        }),
      });
      
      if (processResponse.ok) {
        const result = await processResponse.json();
        console.log('✅ Conversation processed successfully');
        console.log(`📊 Extracted ${result.events?.length || 0} events`);
      } else {
        const error = await processResponse.json();
        console.log('⚠️ Processing test:', error.error || 'Failed');
      }
      
    } else {
      console.log('❌ Cannot reach backend. Make sure it\'s running.');
      console.log('💡 Run: cd packages/backend && pnpm dev');
    }
    
    console.log('\n✅ Integration tests complete!');
    
  } catch (error) {
    console.error('❌ Integration test failed:', error.message);
    console.error('💡 Make sure backend is running on port 3000');
  }
}

testFullStack();