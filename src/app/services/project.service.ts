import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Project, ProjectCreate, ProjectUpdate } from '../models/project.model';
import { API_CONFIG, getApiUrl } from './api.config';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly apiUrl = getApiUrl(API_CONFIG.endpoints.projects);
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  public projects$ = this.projectsSubject.asObservable();

  constructor(private http: HttpClient) {}

  getProjects(skip = 0, limit = 100): Observable<Project[]> {
    const params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http.get<Project[]>(this.apiUrl, { params }).pipe(
      tap((projects) => this.projectsSubject.next(projects))
    );
  }

  getProjectById(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.apiUrl}${id}`);
  }

  createProject(project: ProjectCreate): Observable<Project> {
    return this.http.post<Project>(this.apiUrl, project).pipe(
      tap(() => this.refreshProjects())
    );
  }

  updateProject(id: number, project: ProjectUpdate): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}${id}`, project).pipe(
      tap(() => this.refreshProjects())
    );
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${id}`).pipe(
      tap(() => this.refreshProjects())
    );
  }

  private refreshProjects(): void {
    this.getProjects().subscribe();
  }
}
