import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, map } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { Task, getTaskStatus } from '../../models/task.model';

/**
 * Dashboard Component
 *
 * Main overview page showing task statistics and quick actions
 * Following principles:
 * - Single Responsibility: Displays dashboard overview only
 * - OnPush Change Detection: Optimized performance with immutable data
 * - Reactive Programming: Uses Observables for data streaming
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {
  tasks$: Observable<Task[]>;

  stats$: Observable<{
    todoTasks: number;
    inProgressTasks: number;
    doneTasks: number;
  }>;

  constructor(private taskService: TaskService) {
    this.tasks$ = this.taskService.tasks$;

    this.stats$ = this.tasks$.pipe(
      map((tasks) => ({
        todoTasks: tasks.filter((t) => getTaskStatus(t) === 'todo').length,
        inProgressTasks: tasks.filter((t) => getTaskStatus(t) === 'in_progress').length,
        doneTasks: tasks.filter((t) => getTaskStatus(t) === 'done').length
      }))
    );
  }

  toggleComplete(task: Task, event: Event): void {
    event.stopPropagation();
    const nextStatus = getTaskStatus(task) === 'done' ? 'todo' : 'done';
    this.taskService
      .updateTask(task.id, {
        status: nextStatus,
        is_completed: nextStatus === 'done'
      })
      .subscribe();
  }

  ngOnInit(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        console.log('✅ Dashboard: Tasks loaded:', tasks);
      },
      error: (error) => {
        console.error('❌ Dashboard: Error loading tasks:', error);
      }
    });
  }
}
