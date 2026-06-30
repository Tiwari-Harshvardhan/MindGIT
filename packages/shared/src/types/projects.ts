import type { Decision } from './decisions.js';
import type { Intention } from './intentions.js';

export interface Project {
  id: string;
  name: string;
  userId: string;
  description?: string;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface ProjectContext {
  summary: string;
  status: string;
  lastActivity: string;
  recentDecisions: Decision[];
  currentIntentions: Intention[];
  nextActions: string[];
}