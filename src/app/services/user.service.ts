import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User, UserCreate, UserUpdate } from '../models/user.model';
import { getApiUrl, API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly apiUrl = getApiUrl(API_CONFIG.endpoints.users);
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();
  private lastIncludeDeleted = false;

  constructor(private http: HttpClient) {}

  getCachedUsers(): User[] {
    return this.usersSubject.value;
  }

  getActiveUsers(): User[] {
    return this.usersSubject.value.filter((user) => !user.deleted_at);
  }

  getUsers(skip: number = 0, limit: number = 100, includeDeleted = false): Observable<User[]> {
    this.lastIncludeDeleted = includeDeleted;
    const params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString())
      .set('include_deleted', String(includeDeleted));

    return this.http.get<User[]>(this.apiUrl, { params }).pipe(
      tap((users) => this.usersSubject.next(users))
    );
  }

  getUserById(id: number, includeDeleted = false): Observable<User> {
    const params = new HttpParams().set('include_deleted', String(includeDeleted));
    return this.http.get<User>(`${this.apiUrl}${id}`, { params });
  }

  createUser(user: UserCreate): Observable<User> {
    return this.http.post<User>(this.apiUrl, user).pipe(
      tap(() => this.refreshUsers())
    );
  }

  updateUser(id: number, user: UserUpdate): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}${id}`, user).pipe(
      tap(() => this.refreshUsers())
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${id}`).pipe(
      tap(() => this.refreshUsers())
    );
  }

  private refreshUsers(): void {
    this.getUsers(0, 100, this.lastIncludeDeleted).subscribe();
  }
}
