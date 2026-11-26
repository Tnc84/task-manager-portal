import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { User } from '../models/user.model';
import { UserService } from './user.service';

const STORAGE_KEY = 'task_manager_actor_user_id';

@Injectable({
  providedIn: 'root'
})
export class CurrentUserService {
  private readonly currentUserSubject = new BehaviorSubject<User | null>(null);
  readonly currentUser$ = this.currentUserSubject.asObservable();
  readonly isAdmin$: Observable<boolean> = this.currentUser$.pipe(
    map((user) => !!user?.is_superuser)
  );

  constructor(private userService: UserService) {}

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get actorUserId(): number | null {
    return this.currentUserSubject.value?.id ?? null;
  }

  initialize(): void {
    this.userService.getUsers().subscribe({
      next: (users) => this.syncFromUsers(users),
      error: () => this.currentUserSubject.next(null)
    });
  }

  setCurrentUserId(userId: number | null): void {
    if (userId == null) {
      localStorage.removeItem(STORAGE_KEY);
      this.currentUserSubject.next(null);
      return;
    }

    const selected =
      this.userService.getActiveUsers().find((u) => u.id === userId) ?? null;

    if (selected) {
      localStorage.setItem(STORAGE_KEY, String(selected.id));
      this.currentUserSubject.next(selected);
      return;
    }

    this.userService.getUsers().subscribe({
      next: (users) => {
        const user = users.find((u) => u.id === userId && !u.deleted_at) ?? null;
        if (user) {
          localStorage.setItem(STORAGE_KEY, String(user.id));
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
        this.currentUserSubject.next(user);
      }
    });
  }

  private syncFromUsers(users: User[]): void {
    const active = users.filter((u) => !u.deleted_at);
    const savedId = Number(localStorage.getItem(STORAGE_KEY));
    const savedUser = active.find((u) => u.id === savedId);
    const selected = savedUser ?? active.find((u) => u.is_superuser) ?? active[0] ?? null;

    if (selected) {
      localStorage.setItem(STORAGE_KEY, String(selected.id));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    this.currentUserSubject.next(selected);
  }
}
