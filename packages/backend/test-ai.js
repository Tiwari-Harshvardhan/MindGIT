import { openai, DEFAULT_MODEL, isOpenRouterConfigured } from './src/config/openrouter.js';

async function testAI() {
  console.log('🔍 Testing OpenRouter AI connection...');
  
  // Check if configured
  if (!isOpenRouterConfigured()) {
    console.error('❌ OpenRouter not configured!');
    console.error('💡 Set OPENROUTER_API_KEY in .env file');
    process.exit(1);
  }
  
  console.log('🤖 Model:', DEFAULT_MODEL);
  
  try {
    console.log('\n📤 Sending test request...');
    
    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant. Respond with a short, simple answer.',
        },
        {
          role: 'user',
          content: 'Say "Hello! MindGit AI is working!"',
        },
      ],
      max_tokens: 50,
      temperature: 0.1,
    });
    
    const message = response.choices[0]?.message?.content || 'No response';
    console.log('✅ AI Response:', message);
    console.log('📊 Tokens used:', response.usage?.total_tokens || 'N/A');
    
    // Test extraction capability
    console.log('\n📤 Testing extraction capability...');
    const extractResponse = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'system',
          content: 'Extract decisions from the following text. Return JSON only.',
        },
        {
          role: 'user',
          content: 'We decided to use LightGBM because XGBoost was too slow. The alternatives were Random Forest and SVM.',
        },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    });
    
    console.log('✅ Extraction test passed!');
    console.log('📊 Result:', extractResponse.choices[0]?.message?.content || 'No response');
    
    console.log('\n✅ All AI tests passed!');
    
  } catch (error) {
    console.error('❌ AI test failed:', error.message);
    if (error.status === 401) {
      console.error('💡 Invalid API key. Check OPENROUTER_API_KEY in .env');
    } else if (error.status === 429) {
      console.error('💡 Rate limit exceeded. Try again later.');
    } else if (error.code === 'ENOTFOUND') {
      console.error('💡 Network error. Check internet connection.');
    }
    process.exit(1);
  }
}

testAI();