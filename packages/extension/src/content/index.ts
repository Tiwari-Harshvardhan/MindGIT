// Content script for MindGit - ChatGPT capture

console.log('[MindGit] 🚀 Content script loaded!');

// Helper to send capture to background
function sendCapture(messages: any[], threadTitle: string) {
  if (messages.length === 0) return;
  
  chrome.runtime.sendMessage({
    type: 'capture-activity',
    payload: {
      platform: 'chatgpt',
      threadTitle: threadTitle || 'Untitled',
      messages: messages,
      metadata: {
        conversationId: window.location.pathname,
        model: 'GPT-4',
        project: detectProject(messages)
      },
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString()
    }
  }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('[MindGit] ❌ Send error:', chrome.runtime.lastError);
    } else {
      console.log('[MindGit] ✅ Capture sent!', messages.length, 'messages');
    }
  });
}

// Detect project name from messages
function detectProject(messages: any[]): string {
  const text = messages.map(m => m.content).join(' ');
  const patterns = [
    /(?:project|app|system)\s+["']?([A-Za-z0-9\s]+)["']?/i,
    /(?:for|about)\s+["']?([A-Za-z0-9\s]+)["']?/i,
    /(?:called|named)\s+["']?([A-Za-z0-9\s]+)["']?/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }
  return 'General';
}

// Extract messages from ChatGPT DOM
function extractMessages() {
  const messages: any[] = [];
  
  // Try multiple selectors for ChatGPT
  const selectors = [
    '[data-message-author-role]',
    '.group .prose',
    '.message',
    '[data-testid="conversation-turn"]'
  ];
  
  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    if (elements.length > 0) {
      for (const el of elements) {
        const role = el.getAttribute('data-message-author-role') || 
                     (el.closest('[data-message-author-role]')?.getAttribute('data-message-author-role'));
        const content = el.textContent?.trim();
        if (content && content.length > 10 && (role === 'user' || role === 'assistant' || !role)) {
          messages.push({
            role: role === 'user' ? 'user' : 'assistant',
            content: content
          });
        }
      }
      if (messages.length > 0) break;
    }
  }
  
  return messages;
}

// Get thread title
function getThreadTitle(): string {
  const titleEl = document.querySelector('h1, .text-2xl, .font-semibold');
  return titleEl?.textContent?.trim() || 'Untitled';
}

// Main capture function
function captureConversation() {
  try {
    const messages = extractMessages();
    if (messages.length === 0) return;
    
    // Check if we already captured this
    const hash = JSON.stringify(messages.slice(-3));
    if (hash === (window as any).__mindgit_last_hash) return;
    (window as any).__mindgit_last_hash = hash;
    
    const threadTitle = getThreadTitle();
    sendCapture(messages, threadTitle);
    
  } catch (e) {
    console.error('[MindGit] Capture error:', e);
  }
}

// Setup mutation observer
let debounceTimer: any = null;
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(captureConversation, 2000);
});

// Start observing
function startObserver() {
  try {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
    console.log('[MindGit] 👀 Observer started');
  } catch (e) {
    console.error('[MindGit] Observer error:', e);
  }
}

// Initial capture after page loads
setTimeout(() => {
  console.log('[MindGit] 🔍 Initial capture...');
  captureConversation();
}, 3000);

// Start observer
startObserver();

// Send ready message to background
chrome.runtime.sendMessage({
  type: 'content-script-ready',
  payload: { url: window.location.href, platform: 'chatgpt' }
}, (response) => {
  console.log('[MindGit] 📡 Background connected:', response);
});

// Manual trigger via postMessage
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  if (event.data?.type === 'mindgit-capture') {
    console.log('[MindGit] 📨 Manual capture triggered');
    captureConversation();
  }
});

console.log('[MindGit] ✅ Content script ready!');