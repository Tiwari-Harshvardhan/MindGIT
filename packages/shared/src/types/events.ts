import { EventType, Platform } from '../constants/index.js';

export interface Event {
  id: string;
  projectId: string;
  userId: string;
  conversationId?: string;
  type: EventType;
  content: string;
  confidence?: number;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface CapturedEvent {
  id: string;
  platform: Platform;
  threadTitle: string;
  messages: Message[];
  metadata: PlatformMetadata;
  url: string;
  title: string;
  timestamp: string;
  project?: string;
  synced: boolean;
  capturedAt: string;
}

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

export interface ExtractedEvent {
  type: EventType;
  content: string;
  confidence: number;
  reason?: string;
  alternatives?: string[];
  context?: string;
}