/**
 * Task Priority
 * Enum for task priority levels
 */
export type TaskPriority = 'low' | 'medium' | 'high';

/**
 * Task workflow status
 */
export type TaskStatus = 'todo' | 'in_progress' | 'done';

/**
 * Task Model
 * Represents a task entity as defined in the Task Manager API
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
  created_at: string;
  updated_at: string | null;
}

/**
 * Task Create DTO
 * Data transfer object for creating new tasks
 */
export interface TaskCreate {
  title: string;
  description?: string | null;
  is_completed?: boolean;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  owner_id: number;
}

/**
 * Task Update DTO
 * Data transfer object for updating existing tasks
 */
export interface TaskUpdate {
  title?: string;
  description?: string | null;
  is_completed?: boolean;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
}

/**
 * Resolve workflow status with fallback for older payloads.
 */
export function getTaskStatus(task: Pick<Task, 'status' | 'is_completed'>): TaskStatus {
  if (task.status === 'todo' || task.status === 'in_progress' || task.status === 'done') {
    return task.status;
  }
  return task.is_completed ? 'done' : 'todo';
}
