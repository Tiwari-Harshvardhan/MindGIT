export interface Decision {
  id: string;
  projectId: string;
  userId: string;
  decision: string;
  reason: string;
  alternatives: string[];
  confidence: number;
  context?: string;
  relatedTo: string[];
  createdAt: string;
  updatedAt: string;
  project?: {
    name: string;
  };
}

export interface CreateDecisionInput {
  decision: string;
  reason: string;
  alternatives?: string[];
  confidence?: number;
  context?: string;
}