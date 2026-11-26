import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, filter, take } from 'rxjs';
import { UserService } from '../../services/user.service';
import { CurrentUserService } from '../../services/current-user.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserListComponent implements OnInit {
  users$: Observable<User[]>;
  isAdmin$: Observable<boolean>;

  constructor(
    private userService: UserService,
    private currentUserService: CurrentUserService
  ) {
    this.users$ = this.userService.users$;
    this.isAdmin$ = this.currentUserService.isAdmin$;
  }

  ngOnInit(): void {
    this.currentUserService.currentUser$
      .pipe(
        filter((user): user is NonNullable<typeof user> => user !== null),
        take(1)
      )
      .subscribe((user) => {
        this.userService.getUsers(0, 100, !!user.is_superuser).subscribe({
          error: (error) => {
            alert('Failed to load users: ' + (error.message || 'Unknown error'));
          }
        });
      });
  }

  isDeleted(user: User): boolean {
    return !!user.deleted_at;
  }

  getDisplayName(user: User): string {
    return user.full_name || user.username;
  }

  getRoleBadge(user: User): string {
    return user.is_superuser ? 'Admin' : 'User';
  }

  deleteUser(user: User, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.currentUserService.currentUser?.is_superuser) {
      alert('Only admins can delete users');
      return;
    }

    if (user.deleted_at) {
      return;
    }

    if (this.currentUserService.actorUserId === user.id) {
      alert('You cannot delete your own account');
      return;
    }

    if (!confirm(`Delete user "${this.getDisplayName(user)}"?`)) {
      return;
    }

    this.userService.deleteUser(user.id).subscribe({
      error: (error) => {
        alert('Failed to delete user: ' + (error.error?.detail || error.message || 'Unknown error'));
      }
    });
  }
}
