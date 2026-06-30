import { IndexedDBStorage } from '../storage/IndexedDB';
import { ApiClient } from '../utils/api';
import { logger } from '../utils/logger';

interface CapturedEvent {
  id: string;
  platform: string;
  threadTitle: string;
  messages: any[];
  metadata: any;
  url: string;
  title: string;
  timestamp: string;
  project?: string;
  synced: boolean;
  capturedAt: string;
}

class BackgroundService {
  private storage: IndexedDBStorage;
  private api: ApiClient;
  private initialized = false;

  constructor() {
    this.storage = new IndexedDBStorage();
    this.api = new ApiClient();
    this.setupAlarms();
    this.setupMessageListeners();
    this.initialize();
  }

  private async initialize() {
    try {
      await this.storage.init();
      this.initialized = true;
      logger.info('Background service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize background service:', error);
    }
  }

  private setupAlarms() {
  // Remove the daily snapshot alarm - let users trigger manually
  // Keep only sync events
  chrome.alarms.create('sync-events', {
    periodInMinutes: 5,
  });

  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === 'sync-events') {
      await this.syncPendingEvents();
    }
  });
}

  private setupMessageListeners() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message).then(sendResponse);
      return true;
    });
  }

 private async getProjects() {
  try {
    logger.info('Getting projects from API...');
    const result = await this.api.getProjects();
    logger.info('API result:', result);
    
    if (result && result.success) {
      // result.projects should now be an array of strings (project names)
      const projects = result.projects || [];
      logger.info('Projects found:', projects.length, projects);
      
      // Store in chrome.storage.local for persistence
      await chrome.storage.local.set({ projects });
      return { success: true, projects };
    }
    
    // Fallback to storage
    const stored = await chrome.storage.local.get('projects');
    return { success: true, projects: stored.projects || [] };
  } catch (error) {
    logger.error('Failed to get projects:', error);
    try {
      const stored = await chrome.storage.local.get('projects');
      return { success: true, projects: stored.projects || [] };
    } catch {
      return { success: false, error: String(error), projects: [] };
    }
  }
}

private async getEvents(projectName?: string) {
  try {
    const events = await this.storage.getEvents();
    const filtered = projectName 
      ? events.filter(e => e.project === projectName)
      : events;
    return { success: true, events: filtered };
  } catch (error) {
    logger.error('Failed to get events:', error);
    return { success: false, error: String(error), events: [] };
  }
}

  private async handleMessage(message: any) {
  try {
    if (!this.initialized) {
      await this.initialize();
    }

    switch (message.type) {
      case 'capture-activity':
        return await this.handleActivityCapture(message.payload);
      case 'generate-snapshot':
        return await this.generateManualSnapshot(message.projectId);
      case 'get-project-context':
        return await this.getProjectContext(message.projectId);
      case 'set-intention':
        return await this.setIntention(message.payload);
      case 'content-script-ready':
        logger.info('Content script ready:', message.payload);
        return { success: true, message: 'Content script registered' };
      case 'get-projects':
        return await this.getProjects();
      case 'get-events':
        return await this.getEvents(message.projectName);
      default:
        logger.warn('Unknown message type:', message.type);
        return { success: false, error: 'Unknown message type' };
    }
  } catch (error) {
    logger.error('Message handling error:', error);
    return { success: false, error: String(error) };
  }
}

  private async handleActivityCapture(payload: any) {
    try {
      const event: CapturedEvent = {
        ...payload,
        id: crypto.randomUUID(),
        capturedAt: new Date().toISOString(),
        synced: false,
      };

      await this.storage.saveEvent(event);
      await this.syncEvent(event);

      return { success: true, event };
    } catch (error) {
      logger.error('Activity capture failed:', error);
      return { success: false, error: String(error) };
    }
  }

  private async syncEvent(event: CapturedEvent) {
    try {
      const result = await this.api.sendEvent(event);
      if (result.success) {
        await this.storage.markSynced(event.id);
        logger.info('Event synced:', event.id);
      }
      return result;
    } catch (error) {
      logger.error('Sync failed for event:', event.id, error);
      return { success: false, error: String(error) };
    }
  }

  private async syncPendingEvents() {
    try {
      const pending = await this.storage.getPendingEvents();
      for (const event of pending) {
        await this.syncEvent(event);
      }
    } catch (error) {
      logger.error('Sync pending events failed:', error);
    }
  }

  private async generateDailySnapshot() {
    try {
      const todayEvents = await this.storage.getTodayEvents();
      if (todayEvents.length === 0) {
        logger.info('No events today, skipping snapshot');
        return;
      }

      const eventsByProject = this.groupEventsByProject(todayEvents);

      for (const [projectId, events] of eventsByProject) {
        const result = await this.api.generateSnapshot(projectId, events);
        if (result.success) {
          await this.storage.saveSnapshot(result.snapshot);
          logger.info('Daily snapshot generated for project:', projectId);
        }
      }
    } catch (error) {
      logger.error('Daily snapshot generation failed:', error);
    }
  }

  private async generateManualSnapshot(projectId: string) {
    try {
      const events = await this.storage.getProjectEvents(projectId);
      const result = await this.api.generateSnapshot(projectId, events);
      if (result.success) {
        await this.storage.saveSnapshot(result.snapshot);
        return { success: true, snapshot: result.snapshot };
      }
      return { success: false, error: 'Failed to generate snapshot' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  private async getProjectContext(projectId: string) {
    return await this.api.getProjectContext(projectId);
  }

  private async setIntention(payload: { projectId: string; content: string }) {
    return await this.api.setIntention(payload);
  }

  private groupEventsByProject(events: CapturedEvent[]): Map<string, CapturedEvent[]> {
    const groups = new Map<string, CapturedEvent[]>();
    for (const event of events) {
      const key = event.project || 'unknown';
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(event);
    }
    return groups;
  }
}

// Initialize background service
new BackgroundService();