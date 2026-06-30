export interface Project {
  id: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
  userId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    decisions: number;
    snapshots: number;
    events: number;
  };
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}