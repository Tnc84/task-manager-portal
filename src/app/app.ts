import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { UserService } from './services/user.service';
import { CurrentUserService } from './services/current-user.service';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  title = 'Task Manager Portal';
  users$: Observable<User[]>;
  currentUser$: Observable<User | null>;
  selectedUserId: number | null = null;

  navItems = [
    { path: '/board', icon: '🗂️', label: 'Board' },
    { path: '/projects', icon: '📁', label: 'Projects' },
    { path: '/tasks', icon: '📝', label: 'Tasks' },
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/users', icon: '👥', label: 'Users' }
  ];

  constructor(
    private userService: UserService,
    private currentUserService: CurrentUserService
  ) {
    this.users$ = this.userService.users$;
    this.currentUser$ = this.currentUserService.currentUser$;
  }

  ngOnInit(): void {
    this.currentUserService.initialize();
    this.currentUserService.currentUser$.subscribe((user) => {
      this.selectedUserId = user?.id ?? null;
    });
  }

  onActorChange(userId: number | null): void {
    this.currentUserService.setCurrentUserId(userId);
  }

  getAngularVersion(): string {
    return '20';
  }
}
