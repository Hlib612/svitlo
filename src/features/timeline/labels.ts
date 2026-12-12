import type { SlotStatus, TaskNeed } from './types';
import type { IconName } from './Icon';

export const STATUS_LABEL: Record<SlotStatus, string> = {
  on: 'Світло є',
  off: 'Немає світла',
  maybe: 'Можливі відключення',
};

export const STATUS_SHORT: Record<SlotStatus, string> = {
  on: 'Світло',
  off: 'Немає',
  maybe: 'Можливо',
};

export const NEED_LABEL: Record<TaskNeed, string> = {
  light: 'Світло',
  internet: 'Інтернет',
  any: 'Будь-коли',
};

export const NEED_ICON: Record<TaskNeed, IconName> = {
  light: 'bolt',
  internet: 'wifi',
  any: 'moon',
};
