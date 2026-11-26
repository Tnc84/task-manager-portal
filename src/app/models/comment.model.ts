export interface Comment {
  id: number;
  content: string;
  task_id: number;
  author_id: number;
  created_at: string;
  updated_at: string | null;
}

export interface CommentCreate {
  content: string;
  author_id: number;
}

export interface CommentUpdate {
  content: string;
}
