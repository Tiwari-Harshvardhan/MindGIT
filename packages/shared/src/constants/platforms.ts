export enum Platform {
  CHATGPT = 'chatgpt',
  CLAUDE = 'claude',
  GEMINI = 'gemini',
  CURSOR = 'cursor',
  GITHUB = 'github',
  WINDSURF = 'windsurf',
  UNKNOWN = 'unknown',
}

export const PlatformLabels: Record<Platform, string> = {
  [Platform.CHATGPT]: 'ChatGPT',
  [Platform.CLAUDE]: 'Claude',
  [Platform.GEMINI]: 'Gemini',
  [Platform.CURSOR]: 'Cursor',
  [Platform.GITHUB]: 'GitHub',
  [Platform.WINDSURF]: 'Windsurf',
  [Platform.UNKNOWN]: 'Unknown',
};

export const PlatformIcons: Record<Platform, string> = {
  [Platform.CHATGPT]: '🤖',
  [Platform.CLAUDE]: '🧠',
  [Platform.GEMINI]: '🌟',
  [Platform.CURSOR]: '💻',
  [Platform.GITHUB]: '🐙',
  [Platform.WINDSURF]: '🌊',
  [Platform.UNKNOWN]: '📝',
};