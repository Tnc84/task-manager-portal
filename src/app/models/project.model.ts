export interface Project {
  id: number;
  name: string;
  description: string | null;
  key: string;
  created_at: string;
  updated_at: string | null;
}

export interface ProjectCreate {
  name: string;
  description?: string | null;
  key: string;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
  key?: string;
}
