import OpenAI from 'openai';
import { config } from './index.js';

export const openai = new OpenAI({
  apiKey: config.openrouter.apiKey,
  baseURL: config.openrouter.baseUrl,
});

// Helper to check if we have a valid API key
export const isOpenRouterConfigured = () => {
  return !!config.openrouter.apiKey && config.openrouter.apiKey !== '';
};

export const DEFAULT_MODEL = 'meta-llama/llama-3.2-3b-instruct:free';

console.log(`🔑 OpenRouter configured: ${isOpenRouterConfigured() ? '✅' : '❌'}`);
console.log(`🤖 Model: ${DEFAULT_MODEL}`);