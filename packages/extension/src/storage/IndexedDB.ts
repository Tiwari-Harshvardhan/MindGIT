export class IndexedDBStorage {
  private dbName = 'MindGit';
  private version = 1;
  private db: IDBDatabase | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized && this.db) {
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('events')) {
          const eventsStore = db.createObjectStore('events', {
            keyPath: 'id',
          });
          eventsStore.createIndex('timestamp', 'timestamp');
          eventsStore.createIndex('project', 'project');
          eventsStore.createIndex('synced', 'synced');
        }

        if (!db.objectStoreNames.contains('snapshots')) {
          const snapshotsStore = db.createObjectStore('snapshots', {
            keyPath: 'id',
          });
          snapshotsStore.createIndex('projectId', 'projectId');
          snapshotsStore.createIndex('date', 'date');
        }

        if (!db.objectStoreNames.contains('intentions')) {
          const intentionsStore = db.createObjectStore('intentions', {
            keyPath: 'id',
          });
          intentionsStore.createIndex('projectId', 'projectId');
          intentionsStore.createIndex('createdAt', 'createdAt');
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        this.initialized = true;
        console.log('✅ IndexedDB initialized successfully');
        resolve();
      };

      request.onerror = (event) => {
        const error = (event.target as IDBOpenDBRequest).error;
        console.error('❌ IndexedDB initialization failed:', error);
        reject(error);
      };
    });
  }

  private ensureInitialized() {
    if (!this.initialized || !this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }
  }

  private getStore(storeName: string, mode: IDBTransactionMode = 'readonly') {
    this.ensureInitialized();
    const transaction = this.db!.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  async saveEvent(event: any): Promise<void> {
    const store = this.getStore('events', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(event);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

 async getPendingEvents(): Promise<any[]> {
  const store = this.getStore('events');
  const index = store.index('synced');
  return new Promise((resolve, reject) => {
    const events: any[] = [];
    try {
      const range = IDBKeyRange.only(false);
      const request = index.openCursor(range);
      request.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result;
        if (cursor) {
          events.push(cursor.value);
          cursor.continue();
        } else {
          resolve(events);
        }
      };
      request.onerror = () => reject(request.error);
    } catch (error) {
      // If range fails, get all and filter
      const allRequest = index.openCursor();
      allRequest.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result;
        if (cursor) {
          if (cursor.value.synced === false) {
            events.push(cursor.value);
          }
          cursor.continue();
        } else {
          resolve(events);
        }
      };
      allRequest.onerror = () => reject(allRequest.error);
    }
  });
}

  async markSynced(id: string): Promise<void> {
    const store = this.getStore('events', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = (e) => {
        const result = (e.target as IDBRequest).result;
        if (result) {
          result.synced = true;
          const updateRequest = store.put(result);
          updateRequest.onsuccess = () => resolve();
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          resolve();
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getTodayEvents(): Promise<any[]> {
    const store = this.getStore('events');
    const index = store.index('timestamp');
    const today = new Date().toISOString().split('T')[0];
    const range = IDBKeyRange.bound(
      `${today}T00:00:00`,
      `${today}T23:59:59`
    );

    return new Promise((resolve, reject) => {
      const events: any[] = [];
      const request = index.openCursor(range);
      request.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result;
        if (cursor) {
          events.push(cursor.value);
          cursor.continue();
        } else {
          resolve(events);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getProjectEvents(projectId: string): Promise<any[]> {
    const store = this.getStore('events');
    const index = store.index('project');
    return new Promise((resolve, reject) => {
      const events: any[] = [];
      const request = index.openCursor(IDBKeyRange.only(projectId));
      request.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result;
        if (cursor) {
          events.push(cursor.value);
          cursor.continue();
        } else {
          resolve(events);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }


async getEvents(): Promise<any[]> {
  const store = this.getStore('events');
  return new Promise((resolve, reject) => {
    const events: any[] = [];
    const request = store.openCursor();
    request.onsuccess = (e) => {
      const cursor = (e.target as IDBRequest).result;
      if (cursor) {
        events.push(cursor.value);
        cursor.continue();
      } else {
        resolve(events);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

  async getProjects(): Promise<string[]> {
  const store = this.getStore('events');
  const index = store.index('project');
  return new Promise((resolve, reject) => {
    const projects = new Set<string>();
    const request = index.openCursor();
    request.onsuccess = (e) => {
      const cursor = (e.target as IDBRequest).result;
      if (cursor) {
        if (cursor.value.project) {
          projects.add(cursor.value.project);
        }
        cursor.continue();
      } else {
        resolve(Array.from(projects));
      }
    };
    request.onerror = () => reject(request.error);
  });
}

  async saveSnapshot(snapshot: any): Promise<void> {
    const store = this.getStore('snapshots', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(snapshot);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getLatestSnapshot(projectId: string): Promise<any | null> {
    const store = this.getStore('snapshots');
    const index = store.index('projectId');
    return new Promise((resolve, reject) => {
      const request = index.openCursor(IDBKeyRange.only(projectId), 'prev');
      request.onsuccess = (e) => {
        const cursor = (e.target as IDBRequest).result;
        if (cursor) {
          resolve(cursor.value);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }
}