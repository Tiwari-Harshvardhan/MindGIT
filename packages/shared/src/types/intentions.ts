export interface Intention {
  id: string;
  projectId: string;
  userId: string;
  content: string;
  context?: string;
  priority: number;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIntentionInput {
  projectId: string;
  userId: string;
  content: string;
  context?: string;
  priority?: number;
}