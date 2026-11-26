import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Task, TaskCreate, TaskUpdate } from '../models/task.model';
import { getApiUrl, API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly apiUrl = getApiUrl(API_CONFIG.endpoints.tasks);
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();
  private lastProjectFilter: number | null | undefined = undefined;
  private lastIncludeDeleted = false;

  constructor(private http: HttpClient) {}

  getTasks(
    skip: number = 0,
    limit: number = 100,
    projectId?: number | null,
    includeDeleted = false
  ): Observable<Task[]> {
    this.lastProjectFilter = projectId;
    this.lastIncludeDeleted = includeDeleted;

    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString())
      .set('include_deleted', String(includeDeleted));

    if (projectId != null) {
      params = params.set('project_id', projectId.toString());
    }

    return this.http.get<Task[]>(this.apiUrl, { params }).pipe(
      tap((tasks) => this.tasksSubject.next(tasks))
    );
  }

  getTaskById(id: number, includeDeleted = false): Observable<Task> {
    const params = new HttpParams().set('include_deleted', String(includeDeleted));
    return this.http.get<Task>(`${this.apiUrl}${id}`, { params });
  }

  createTask(task: TaskCreate): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task).pipe(
      tap(() => this.refreshTasks())
    );
  }

  updateTask(id: number, task: TaskUpdate): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}${id}`, task).pipe(
      tap(() => this.refreshTasks())
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${id}`).pipe(
      tap(() => this.refreshTasks())
    );
  }

  private refreshTasks(): void {
    this.getTasks(0, 100, this.lastProjectFilter, this.lastIncludeDeleted).subscribe();
  }
}
