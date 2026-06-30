import type { PlatformAdapter } from '../types';

export class ThreadExtractor {
  constructor(private adapter: PlatformAdapter) {}

  extract(): string {
    return this.adapter.extractThreadTitle();
  }
}