export interface ITodo {
  id: string;
  value: string;
  isCompleted: boolean;
  /** ISO date string, e.g. "2026-08-01". Optional. */
  dueDate?: string;
}