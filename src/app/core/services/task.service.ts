import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Task } from '../../models/task.model';

const API_URL = '/api/tasks';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(private http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(API_URL);
  }

  addTask(task: Omit<Task, 'id'>): Observable<Task> {
    return this.http.post<Task>(API_URL, task);
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }

  toggleDone(task: Task): Observable<Task> {
    return this.http
      .patch<Task>(`${API_URL}/${task.id}`, { done: !task.done })
      .pipe(tap((updated) => updated));
  }
}
