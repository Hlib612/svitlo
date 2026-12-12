export type SlotStatus = 'on' | 'off' | 'maybe';
export type TaskNeed = 'light' | 'internet' | 'any';

/** Часовий слот у хвилинах від початку доби (0–1440) */
export interface Slot {
  start: number;
  end: number;
  status: SlotStatus;
}

export interface DaySchedule {
  date: Date;
  slots: Slot[];
}

export interface Task {
  id: string;
  title: string;
  durationMin: number;
  need: TaskNeed;
  done: boolean;
  /** День справи у форматі YYYY-MM-DD */
  dateKey: string;
}

export interface PlacedTask {
  task: Task;
  start: number;
  end: number;
}

export interface Placement {
  placed: PlacedTask[];
  unplaced: Task[];
}
