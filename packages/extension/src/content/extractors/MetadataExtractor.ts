import type { PlatformAdapter, PlatformMetadata } from '../types';

export class MetadataExtractor {
  constructor(private adapter: PlatformAdapter) {}

  extract(): PlatformMetadata {
    return this.adapter.extractMetadata();
  }
}