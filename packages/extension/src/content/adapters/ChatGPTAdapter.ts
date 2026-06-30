import type { PlatformAdapter, Message, PlatformMetadata } from '../types';

export class ChatGPTAdapter implements PlatformAdapter {
  private selectors = {
    messages: '[data-message-author-role]',
    userMessage: '[data-message-author-role="user"]',
    assistantMessage: '[data-message-author-role="assistant"]',
    threadTitle: 'h1',
    projectName: '[data-testid="project-name"]',
    messageContent: '.prose',
  };

  getPlatform(): string {
    return 'chatgpt';
  }

  getMessageElements(): Element[] {
    return Array.from(document.querySelectorAll(this.selectors.messages));
  }

  extractMessage(el: Element): Message | null {
    const isUser = el.matches('[data-message-author-role="user"]');
    const isAssistant = el.matches('[data-message-author-role="assistant"]');

    if (!isUser && !isAssistant) return null;

    const contentEl = el.querySelector(this.selectors.messageContent);
    if (!contentEl) return null;

    return {
      role: isUser ? 'user' : 'assistant',
      content: contentEl.textContent?.trim() || '',
      timestamp: this.extractTimestamp(el),
    };
  }

  extractThreadTitle(): string {
    const el = document.querySelector(this.selectors.threadTitle);
    return el?.textContent?.trim() || 'Untitled';
  }

  extractMetadata(): PlatformMetadata {
    const projectEl = document.querySelector(this.selectors.projectName);
    return {
      project: projectEl?.textContent?.trim() || 'General',
      conversationId: this.extractConversationId(),
      model: this.extractModel(),
    };
  }

  private extractTimestamp(el: Element): string {
    // ChatGPT timestamps are in data attributes
    const timestamp = el.getAttribute('data-message-timestamp');
    if (timestamp) {
      return new Date(parseInt(timestamp)).toISOString();
    }
    return new Date().toISOString();
  }

  private extractConversationId(): string {
    const url = window.location.href;
    const match = url.match(/\/c\/([a-f0-9-]+)/);
    return match?.[1] || '';
  }

  private extractModel(): string {
    // Check for model indicator in UI
    const modelEl = document.querySelector('[data-testid="model-selector"]');
    return modelEl?.textContent?.trim() || 'GPT-4';
  }
}