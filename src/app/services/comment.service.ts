import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Comment, CommentCreate, CommentUpdate } from '../models/comment.model';
import { API_CONFIG, getApiUrl } from './api.config';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private readonly tasksUrl = getApiUrl(API_CONFIG.endpoints.tasks);

  constructor(private http: HttpClient) {}

  getComments(taskId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.tasksUrl}${taskId}/comments`);
  }

  createComment(taskId: number, comment: CommentCreate): Observable<Comment> {
    return this.http.post<Comment>(`${this.tasksUrl}${taskId}/comments`, comment);
  }

  updateComment(taskId: number, commentId: number, comment: CommentUpdate): Observable<Comment> {
    return this.http.put<Comment>(`${this.tasksUrl}${taskId}/comments/${commentId}`, comment);
  }

  deleteComment(taskId: number, commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.tasksUrl}${taskId}/comments/${commentId}`);
  }
}
