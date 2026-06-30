export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface PlatformMetadata {
  project: string;
  conversationId: string;
  model: string;
}

export interface ExtractedContent {
  platform: string;
  messages: Message[];
  threadTitle: string;
  metadata: PlatformMetadata;
  url: string;
  title: string;
  timestamp: string;
}

export interface PlatformAdapter {
  getPlatform(): string;
  getMessageElements(): Element[];
  extractMessage(el: Element): Message | null;
  extractThreadTitle(): string;
  extractMetadata(): PlatformMetadata;
}