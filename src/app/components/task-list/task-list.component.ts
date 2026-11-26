import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, map } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { Task, TaskPriority, TaskStatus, getTaskStatus } from '../../models/task.model';

/**
 * Task List Component
 *
 * Displays all tasks with filtering, sorting capabilities
 * Following principles:
 * - Single Responsibility: Task listing and filtering only
 * - OnPush Change Detection: Performance optimized
 * - Reactive: Uses Observables for data streaming
 */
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
  filteredTasks$: Observable<Task[]>;

  filterStatus: 'all' | TaskStatus = 'all';
  filterPriority: TaskPriority | 'all' = 'all';
  searchTerm = '';

  constructor(
    private taskService: TaskService,
    private route: ActivatedRoute
  ) {
    this.tasks$ = this.taskService.tasks$;
    this.filteredTasks$ = this.tasks$;
  }

  ngOnInit(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        console.log('✅ Tasks loaded successfully:', tasks);
      },
      error: (error) => {
        console.error('❌ Error loading tasks:', error);
        alert('Failed to load tasks: ' + (error.message || 'Unknown error'));
      }
    });

    this.route.queryParamMap.subscribe((params) => {
      const status = params.get('status');
      const priority = params.get('priority');

      this.filterStatus =
        status === 'todo' || status === 'in_progress' || status === 'done'
          ? status
          : 'all';

      this.filterPriority =
        priority === 'low' || priority === 'medium' || priority === 'high'
          ? priority
          : 'all';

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

  toggleComplete(task: Task, event: Event): void {
    event.stopPropagation();
    const nextStatus: TaskStatus = getTaskStatus(task) === 'done' ? 'todo' : 'done';
    this.taskService
      .updateTask(task.id, {
        status: nextStatus,
        is_completed: nextStatus === 'done'
      })
      .subscribe();
  }

  deleteTask(task: Task): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe();
    }
  }

  getDaysUntilDue(dueDate: string | null): number | null {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    const now = new Date();
    const diff = due.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}
