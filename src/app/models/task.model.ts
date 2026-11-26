/**
 * Task Priority
 */
export type TaskPriority = 'low' | 'medium' | 'high';

/**
 * Task workflow status
 */
export type TaskStatus = 'todo' | 'in_progress' | 'done';

/**
 * Task Model
 */
export interface Task {
  id: number;
  title: string;
  description: string | null;
  is_completed: boolean;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  owner_id: number;
  project_id: number | null;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface TaskCreate {
  title: string;
  description?: string | null;
  is_completed?: boolean;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  owner_id: number;
  project_id: number;
}

export interface TaskUpdate {
  title?: string;
  description?: string | null;
  is_completed?: boolean;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  owner_id?: number;
  project_id?: number | null;
}

export function getTaskStatus(task: Pick<Task, 'status' | 'is_completed'>): TaskStatus {
  if (task.status === 'todo' || task.status === 'in_progress' || task.status === 'done') {
    return task.status;
  }
  return task.is_completed ? 'done' : 'todo';
}
