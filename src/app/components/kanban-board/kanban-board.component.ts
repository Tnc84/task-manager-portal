import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { Observable, map } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { UserService } from '../../services/user.service';
import { ProjectService } from '../../services/project.service';
import { Task, TaskStatus, getTaskStatus } from '../../models/task.model';
import { User } from '../../models/user.model';
import { Project } from '../../models/project.model';

interface BoardColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
}

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, DragDropModule],
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KanbanBoardComponent implements OnInit {
  projects$: Observable<Project[]>;
  users$: Observable<User[]>;
  columns$: Observable<BoardColumn[]>;
  selectedProjectId: number | null = null;

  readonly columnIds: TaskStatus[] = ['todo', 'in_progress', 'done'];

  constructor(
    private taskService: TaskService,
    private userService: UserService,
    private projectService: ProjectService,
    private route: ActivatedRoute
  ) {
    this.projects$ = this.projectService.projects$;
    this.users$ = this.userService.users$;
    this.columns$ = this.taskService.tasks$.pipe(
      map((tasks) => {
        const active = tasks.filter((t) => !t.deleted_at);
        return [
          {
            id: 'todo' as const,
            title: 'To Do',
            tasks: active.filter((t) => getTaskStatus(t) === 'todo')
          },
          {
            id: 'in_progress' as const,
            title: 'In Progress',
            tasks: active.filter((t) => getTaskStatus(t) === 'in_progress')
          },
          {
            id: 'done' as const,
            title: 'Done',
            tasks: active.filter((t) => getTaskStatus(t) === 'done')
          }
        ];
      })
    );
  }

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();

    this.route.queryParamMap.subscribe((params) => {
      const projectId = params.get('projectId');
      this.selectedProjectId = projectId ? Number(projectId) : null;
      this.loadTasks();
    });
  }

  onProjectChange(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getTasks(0, 100, this.selectedProjectId).subscribe({
      error: (error) => alert('Failed to load tasks: ' + (error.message || 'Unknown error'))
    });
  }

  drop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const task = event.previousContainer.data[event.previousIndex];
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    this.taskService
      .updateTask(task.id, {
        status: targetStatus,
        is_completed: targetStatus === 'done'
      })
      .subscribe({
        error: () => this.loadTasks()
      });
  }

  getAssignee(users: User[] | null, ownerId: number): string {
    const user = users?.find((u) => u.id === ownerId);
    return user?.full_name || user?.username || `User #${ownerId}`;
  }

  getAssigneeInitial(users: User[] | null, ownerId: number): string {
    return this.getAssignee(users, ownerId).charAt(0).toUpperCase();
  }

  getProjectName(projects: Project[] | null, projectId: number | null): string {
    if (!projectId) return 'No project';
    return projects?.find((p) => p.id === projectId)?.name || `Project #${projectId}`;
  }
}
