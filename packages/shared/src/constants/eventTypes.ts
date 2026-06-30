export enum EventType {
  DECISION = 'DECISION',
  TASK = 'TASK',
  BLOCKER = 'BLOCKER',
  INSIGHT = 'INSIGHT',
  QUESTION = 'QUESTION',
  GOAL = 'GOAL',
  GENERAL = 'GENERAL',
}

export const EventTypeLabels: Record<EventType, string> = {
  [EventType.DECISION]: 'Decision',
  [EventType.TASK]: 'Task',
  [EventType.BLOCKER]: 'Blocker',
  [EventType.INSIGHT]: 'Insight',
  [EventType.QUESTION]: 'Question',
  [EventType.GOAL]: 'Goal',
  [EventType.GENERAL]: 'General',
};

export const EventTypeColors: Record<EventType, string> = {
  [EventType.DECISION]: 'blue',
  [EventType.TASK]: 'green',
  [EventType.BLOCKER]: 'red',
  [EventType.INSIGHT]: 'purple',
  [EventType.QUESTION]: 'yellow',
  [EventType.GOAL]: 'orange',
  [EventType.GENERAL]: 'gray',
};