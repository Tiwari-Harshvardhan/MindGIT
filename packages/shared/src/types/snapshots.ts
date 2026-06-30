export interface Snapshot {
  id: string;
  projectId: string;
  userId: string;
  date: string;
  summary20: string;
  summary2m: string;
  summary10m?: string;
  progress: string[];
  decisions: SnapshotDecision[];
  blockers: string[];
  nextActions: string[];
  createdAt: string;
}

export interface SnapshotDecision {
  decision: string;
  reason: string;
}

export interface SnapshotSummary {
  summary20: string;
  summary2m: string;
  summary10m?: string;
}