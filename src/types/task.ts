export type TaskTag = 'light' | 'internet' | 'none';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatusFilter = 'active' | 'completed';
export type TagFilter = 'all' | TaskTag;

export interface Task {
  id: string;
  title: string;
  durationMinutes: number;
  tag: TaskTag;
  priority: TaskPriority;
  scheduledTime?: string;
  autoSchedule?: boolean;
  completed: boolean;
  createdAt: number;
}

export type TaskFormInput = Omit<Task, 'id' | 'completed' | 'createdAt'>;

export const TAG_META: Record<
  TaskTag,
  { label: string; shortLabel: string; icon: string }
> = {
  light: { label: 'Потрібне світло', shortLabel: 'Світло', icon: '⚡' },
  internet: { label: 'Потрібен інтернет', shortLabel: 'Інтернет', icon: '📶' },
  none: { label: 'Нічого не треба', shortLabel: 'Будь-коли', icon: '🌙' },
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
};