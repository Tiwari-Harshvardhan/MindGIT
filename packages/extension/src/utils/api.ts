const API_BASE = 'http://localhost:3000/api';
const API_KEY = 'joJlNcStsmP5h0u8B1GFDbvq4HUzQEIX';

export class ApiClient {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = API_BASE;
    this.apiKey = API_KEY;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `Request failed: ${response.status}`);
    }

    return response.json();
  }

  async sendEvent(event: any): Promise<{ success: boolean; id: string }> {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  async generateSnapshot(
    projectId: string,
    events: any[]
  ): Promise<{ success: boolean; snapshot: any }> {
    return this.request(`/snapshots/${projectId}`, {
      method: 'POST',
      body: JSON.stringify({ events }),
    });
  }

  async getProjectContext(projectId: string): Promise<{ success: boolean; context: string }> {
    return this.request(`/projects/${projectId}/context`);
  }

  async setIntention(payload: {
    projectId: string;
    content: string;
  }): Promise<{ success: boolean }> {
    return this.request('/intentions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getProjects(): Promise<{ success: boolean; projects: string[] }> {
    try {
      const response = await this.request<any>('/projects', {
        method: 'GET',
      });
      
      console.log('📊 Raw API response in getProjects:', response);
      
      let projects: string[] = [];
      if (response && response.success && Array.isArray(response.projects)) {
        // Map project objects to their name property
        projects = response.projects.map((p: any) => typeof p === 'string' ? p : p.name);
      }
      
      return { success: true, projects };
    } catch (error) {
      console.error('Failed to get projects:', error);
      return { success: false, projects: [] };
    }
  }
}