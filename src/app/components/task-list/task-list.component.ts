import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, filter, map, take } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { UserService } from '../../services/user.service';
import { ProjectService } from '../../services/project.service';
import { CurrentUserService } from '../../services/current-user.service';
import { Task, TaskPriority, TaskStatus, getTaskStatus } from '../../models/task.model';
import { User } from '../../models/user.model';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent implements OnInit {
  tasks$: Observable<Task[]>;
  users$: Observable<User[]>;
  projects$: Observable<Project[]>;
  filteredTasks$: Observable<Task[]>;
  isAdmin$: Observable<boolean>;

  filterStatus: 'all' | TaskStatus = 'all';
  filterPriority: TaskPriority | 'all' = 'all';
  filterProjectId: number | 'all' = 'all';
  searchTerm = '';

  constructor(
    private taskService: TaskService,
    private userService: UserService,
    private projectService: ProjectService,
    private currentUserService: CurrentUserService,
    private route: ActivatedRoute
  ) {
    this.tasks$ = this.taskService.tasks$;
    this.users$ = this.userService.users$;
    this.projects$ = this.projectService.projects$;
    this.filteredTasks$ = this.tasks$;
    this.isAdmin$ = this.currentUserService.isAdmin$;
  }

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();

    this.currentUserService.currentUser$
      .pipe(
        filter((user): user is NonNullable<typeof user> => user !== null),
        take(1)
      )
      .subscribe((user) => {
        const isAdmin = !!user.is_superuser;
        this.userService.getUsers(0, 100, isAdmin).subscribe();
        this.taskService.getTasks(0, 100, undefined, isAdmin).subscribe({
          error: (error) => alert('Failed to load tasks: ' + (error.message || 'Unknown error'))
        });
      });

    this.route.queryParamMap.subscribe((params) => {
      const status = params.get('status');
      const priority = params.get('priority');
      const projectId = params.get('projectId');

      this.filterStatus =
        status === 'todo' || status === 'in_progress' || status === 'done' ? status : 'all';
      this.filterPriority =
        priority === 'low' || priority === 'medium' || priority === 'high' ? priority : 'all';
      this.filterProjectId = projectId ? Number(projectId) : 'all';
      this.applyFilters();
    });
  }

  applyFilters(): void {
    this.filteredTasks$ = this.tasks$.pipe(
      map((tasks) => {
        let filtered = [...tasks];

        if (this.filterStatus !== 'all') {
          filtered = filtered.filter((t) => getTaskStatus(t) === this.filterStatus);
        }
        if (this.filterPriority !== 'all') {
          filtered = filtered.filter((t) => t.priority === this.filterPriority);
        }
        if (this.filterProjectId !== 'all') {
          filtered = filtered.filter((t) => t.project_id === this.filterProjectId);
        }
        if (this.searchTerm) {
          const term = this.searchTerm.toLowerCase();
          filtered = filtered.filter(
            (t) =>
              t.title.toLowerCase().includes(term) ||
              (t.description?.toLowerCase().includes(term) ?? false)
          );
        }
        return filtered;
      })
    );
  }

  resolveStatus(task: Task): TaskStatus {
    return getTaskStatus(task);
  }

  getAssignee(users: User[] | null, ownerId: number): string {
    const user = users?.find((u) => u.id === ownerId);
    return user?.full_name || user?.username || `User #${ownerId}`;
  }

  getAssigneeInitial(users: User[] | null, ownerId: number): string {
    return this.getAssignee(users, ownerId).charAt(0).toUpperCase();
  }

  getProjectLabel(projects: Project[] | null, projectId: number | null): string {
    if (!projectId) return 'No project';
    const project = projects?.find((p) => p.id === projectId);
    return project ? `${project.key}` : `#${projectId}`;
  }

  isDeleted(task: Task): boolean {
    return !!task.deleted_at;
  }

  deleteTask(task: Task): void {
    if (!this.currentUserService.currentUser?.is_superuser) {
      alert('Only admins can delete tasks');
      return;
    }

    if (task.deleted_at) {
      return;
    }

    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      error: (error) => {
        alert('Failed to delete task: ' + (error.error?.detail || error.message || 'Unknown error'));
      }
    });
  }

  getDaysUntilDue(dueDate: string | null): number | null {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    const now = new Date();
    return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }
}
