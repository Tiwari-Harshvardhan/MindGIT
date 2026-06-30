export interface Snapshot {
  id: string;
  projectId: string;
  userId: string;
  date: string;
  summary20: string;
  summary2m: string;
  summary10m?: string;
  progress: string[];
  decisions: Array<{
    decision: string;
    reason: string;
  }>;
  blockers: string[];
  nextActions: string[];
  createdAt: string;
  project?: {
    name: string;
  };
}