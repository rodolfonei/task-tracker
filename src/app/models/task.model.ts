export type Priority = 1 | 2 | 3; // 1 = Low, 2 = Medium, 3 = High

export interface Task {
  id: number;
  title: string;
  priority: Priority;
  done: boolean;
}
