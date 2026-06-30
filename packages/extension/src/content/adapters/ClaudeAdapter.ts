import type { PlatformAdapter, Message, PlatformMetadata } from '../types';

export class ClaudeAdapter implements PlatformAdapter {
  private selectors = {
    messages: '.message',
    userMessage: '.message.user',
    assistantMessage: '.message.assistant',
    threadTitle: '.thread-title',
    projectName: '.project-name',
    messageContent: '.message-content',
  };

  getPlatform(): string {
    return 'claude';
  }

  getMessageElements(): Element[] {
    return Array.from(document.querySelectorAll(this.selectors.messages));
  }

  extractMessage(el: Element): Message | null {
    const isUser = el.matches(this.selectors.userMessage);
    const isAssistant = el.matches(this.selectors.assistantMessage);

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
    // Claude timestamps are in time elements
    const timeEl = el.querySelector('time');
    if (timeEl?.getAttribute('datetime')) {
      return timeEl.getAttribute('datetime')!;
    }
    return new Date().toISOString();
  }

  private extractConversationId(): string {
    const url = window.location.href;
    const match = url.match(/\/chat\/([a-f0-9-]+)/);
    return match?.[1] || '';
  }

  private extractModel(): string {
    // Check for model indicator
    const modelEl = document.querySelector('[data-model]');
    return modelEl?.getAttribute('data-model') || 'Claude';
  }
}