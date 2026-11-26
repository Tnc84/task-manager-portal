import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Observable, map } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { UserService } from '../../services/user.service';
import { ProjectService } from '../../services/project.service';
import { CommentService } from '../../services/comment.service';
import { User } from '../../models/user.model';
import { Project } from '../../models/project.model';
import { Comment } from '../../models/comment.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  users$: Observable<User[]>;
  projects$: Observable<Project[]>;
  comments: Comment[] = [];
  users: User[] = [];
  isEditMode = false;
  taskId: number | null = null;
  isSubmitting = false;
  isPostingComment = false;
  newComment = '';
  commentAuthorId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private userService: UserService,
    private projectService: ProjectService,
    private commentService: CommentService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      priority: ['medium', Validators.required],
      status: ['todo', Validators.required],
      due_date: [''],
      owner_id: [null, Validators.required],
      project_id: [null, Validators.required],
      is_completed: [false]
    });

    this.users$ = this.userService.users$.pipe(
      map((users) => users.filter((user) => !user.deleted_at))
    );
    this.projects$ = this.projectService.projects$;
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe((users) => {
      this.users = users.filter((user) => !user.deleted_at);
      if (!this.commentAuthorId && this.users.length > 0) {
        this.commentAuthorId = this.users[0].id;
      }
    });
    this.projectService.getProjects().subscribe();

    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.taskId = +params['id'];
        this.loadTask(this.taskId);
        this.loadComments(this.taskId);
      }
    });

    const projectId = this.route.snapshot.queryParamMap.get('projectId');
    if (projectId && !this.isEditMode) {
      this.taskForm.patchValue({ project_id: Number(projectId) });
    }
  }

  private loadTask(id: number): void {
    this.taskService.getTaskById(id).subscribe({
      next: (task) => {
        let dueDate = '';
        if (task.due_date) {
          dueDate = new Date(task.due_date).toISOString().slice(0, 16);
        }

        this.taskForm.patchValue({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status || (task.is_completed ? 'done' : 'todo'),
          due_date: dueDate,
          owner_id: task.owner_id,
          project_id: task.project_id,
          is_completed: task.is_completed
        });

        this.commentAuthorId = task.owner_id;
      },
      error: (error) => {
        alert('Failed to load task: ' + (error.error?.detail || error.message || 'Unknown error'));
        this.router.navigate(['/tasks']);
      }
    });
  }

  private loadComments(taskId: number): void {
    this.commentService.getComments(taskId).subscribe({
      next: (comments) => {
        this.comments = comments;
      },
      error: () => {
        this.comments = [];
      }
    });
  }

  addComment(): void {
    if (!this.taskId || !this.commentAuthorId || !this.newComment.trim() || this.isPostingComment) {
      return;
    }

    this.isPostingComment = true;
    this.commentService
      .createComment(this.taskId, {
        content: this.newComment.trim(),
        author_id: this.commentAuthorId
      })
      .subscribe({
        next: (comment) => {
          this.comments = [...this.comments, comment];
          this.newComment = '';
          this.isPostingComment = false;
        },
        error: () => {
          alert('Failed to add comment');
          this.isPostingComment = false;
        }
      });
  }

  deleteComment(comment: Comment): void {
    if (!this.taskId) {
      return;
    }
    if (!confirm('Delete this comment?')) {
      return;
    }

    this.commentService.deleteComment(this.taskId, comment.id).subscribe({
      next: () => {
        this.comments = this.comments.filter((c) => c.id !== comment.id);
      },
      error: () => alert('Failed to delete comment')
    });
  }

  getAuthorName(authorId: number): string {
    const user = this.users.find((u) => u.id === authorId);
    return user?.full_name || user?.username || `User #${authorId}`;
  }

  getAuthorInitial(authorId: number): string {
    return this.getAuthorName(authorId).charAt(0).toUpperCase();
  }

  onSubmit(): void {
    if (this.taskForm.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const formValue = { ...this.taskForm.value };
    formValue.is_completed = formValue.status === 'done';
    formValue.owner_id = Number(formValue.owner_id);
    formValue.project_id = Number(formValue.project_id);

    if (formValue.due_date) {
      formValue.due_date = new Date(formValue.due_date).toISOString();
    } else {
      formValue.due_date = null;
    }

    const request$ =
      this.isEditMode && this.taskId
        ? this.taskService.updateTask(this.taskId, formValue)
        : this.taskService.createTask(formValue);

    request$.subscribe({
      next: () =>
        this.router.navigate(['/board'], {
          queryParams: formValue.project_id ? { projectId: formValue.project_id } : {}
        }),
      error: (error) => {
        console.error('Error saving task:', error);
        this.isSubmitting = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/board']);
  }

  get f() {
    return this.taskForm.controls;
  }
}
