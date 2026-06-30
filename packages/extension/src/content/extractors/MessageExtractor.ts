import type { PlatformAdapter, Message } from '../types';

export class MessageExtractor {
  constructor(private adapter: PlatformAdapter) {}

  extract(): Message[] {
    const elements = this.adapter.getMessageElements();
    const messages: Message[] = [];

    for (const el of elements) {
      const message = this.adapter.extractMessage(el);
      if (message) {
        messages.push(message);
      }
    }

    return messages;
  }
}