import { ChatGPTAdapter } from './adapters/ChatGPTAdapter';
import { ClaudeAdapter } from './adapters/ClaudeAdapter';
import { MessageExtractor } from './extractors/MessageExtractor';
import { ThreadExtractor } from './extractors/ThreadExtractor';
import { MetadataExtractor } from './extractors/MetadataExtractor';
import { logger } from '../utils/logger';
import type { PlatformAdapter, ExtractedContent } from './types';

export class BaseCollector {
  private adapter: PlatformAdapter;
  private messageExtractor: MessageExtractor;
  private threadExtractor: ThreadExtractor;
  private metadataExtractor: MetadataExtractor;
  private observer: MutationObserver | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(platform: string) {
    this.adapter = this.createAdapter(platform);
    this.messageExtractor = new MessageExtractor(this.adapter);
    this.threadExtractor = new ThreadExtractor(this.adapter);
    this.metadataExtractor = new MetadataExtractor(this.adapter);
  }

  private createAdapter(platform: string): PlatformAdapter {
    switch (platform) {
      case 'chatgpt':
        return new ChatGPTAdapter();
      case 'claude':
        return new ClaudeAdapter();
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  start() {
    this.setupObserver();
    this.setupInteractions();
    this.extractCurrentState();
  }

  private setupObserver() {
    this.observer = new MutationObserver(() => {
      // Debounce to avoid excessive calls
      clearTimeout(this.debounceTimer!);
      this.debounceTimer = setTimeout(() => {
        this.extractCurrentState();
      }, 3000);
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  private setupInteractions() {
    // Capture user interactions that might indicate new content
    document.addEventListener('click', () => {
      clearTimeout(this.debounceTimer!);
      this.debounceTimer = setTimeout(() => {
        this.extractCurrentState();
      }, 2000);
    });

    // Capture scroll events for lazy-loaded content
    document.addEventListener('scroll', () => {
      clearTimeout(this.debounceTimer!);
      this.debounceTimer = setTimeout(() => {
        this.extractCurrentState();
      }, 3000);
    });
  }

  private extractCurrentState() {
    try {
      const content = this.extractContent();
      if (content && this.hasChanged(content)) {
        this.sendToBackground(content);
      }
    } catch (error) {
      logger.error('Extraction failed:', error);
    }
  }

  private extractContent(): ExtractedContent | null {
    const messages = this.messageExtractor.extract();
    const threadTitle = this.threadExtractor.extract();
    const metadata = this.metadataExtractor.extract();

    if (messages.length === 0) {
      return null;
    }

    return {
      platform: this.adapter.getPlatform(),
      messages,
      threadTitle,
      metadata,
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString(),
    };
  }

  private hasChanged(newContent: ExtractedContent): boolean {
    // Store last content hash to detect changes
    const hash = this.hashContent(newContent);
    const lastHash = sessionStorage.getItem('mindgit_last_hash');
    if (lastHash === hash) {
      return false;
    }
    sessionStorage.setItem('mindgit_last_hash', hash);
    return true;
  }

  private hashContent(content: ExtractedContent): string {
    return btoa(JSON.stringify({
      messages: content.messages.length,
      thread: content.threadTitle,
      timestamp: content.timestamp,
    }));
  }

  private sendToBackground(content: ExtractedContent) {
    chrome.runtime.sendMessage({
      type: 'capture-activity',
      payload: {
        platform: content.platform,
        threadTitle: content.threadTitle,
        messages: content.messages,
        metadata: content.metadata,
        url: content.url,
        title: content.title,
        timestamp: content.timestamp,
      },
    });
  }

  stop() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    clearTimeout(this.debounceTimer!);
  }
}