export const APP_NAME = 'MindGit';
export const APP_VERSION = '0.1.0';

export const ROUTES = {
  HOME: '/',
  PROJECTS: '/projects',
  PROJECT_DETAIL: '/projects/:id',
  DECISIONS: '/decisions',
  SNAPSHOTS: '/snapshots',
} as const;

export const STATUS_COLORS = {
  ACTIVE: 'bg-green-100 text-green-700',
  PAUSED: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  ARCHIVED: 'bg-gray-100 text-gray-700',
} as const;

export const EVENT_TYPES = {
  DECISION: 'Decision',
  TASK: 'Task',
  BLOCKER: 'Blocker',
  INSIGHT: 'Insight',
  QUESTION: 'Question',
  GOAL: 'Goal',
} as const;