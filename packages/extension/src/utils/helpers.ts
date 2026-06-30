export function generateId(): string {
  return crypto.randomUUID();
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function extractProjectFromMessages(messages: { role: string; content: string }[]): string {
  // Try to find project name in first few messages
  const firstMessages = messages.slice(0, 5);
  for (const msg of firstMessages) {
    // Look for "project", "for", "about" patterns
    const patterns = [
      /(?:project|app|system)\s+["']?([A-Za-z0-9\s]+)["']?/i,
      /(?:for|about)\s+["']?([A-Za-z0-9\s]+)["']?/i,
      /(?:called|named)\s+["']?([A-Za-z0-9\s]+)["']?/i,
    ];
    for (const pattern of patterns) {
      const match = msg.content.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }
  }
  return 'General';
}

export function getPlatformIcon(platform: string): string {
  const icons: Record<string, string> = {
    chatgpt: '🤖',
    claude: '🧠',
    gemini: '🌟',
    cursor: '💻',
    github: '🐙',
  };
  return icons[platform] || '📝';
}