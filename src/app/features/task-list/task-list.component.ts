import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { Task } from '../../models/task.model';
import { TaskItemComponent } from './task-item/task-item.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItemComponent, RouterLink],
  template: `
    <a routerLink="/new">+ New task</a>

    @if (loading) {
      <p>Loading…</p>
    } @else if (error) {
      <p class="error">Could not load tasks. Please try again.</p>
    } @else if (tasks.length === 0) {
      <p>No tasks yet.</p>
    } @else {
      <ul>
        @for (task of tasks; track task.id) {
          <app-task-item
            [task]="task"
            (toggle)="onToggle($event)"
            (delete)="onDelete($event)"
          />
        }
      </ul>
    }
  `
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  error = false;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.error = false;
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      }
    });
  }

  onToggle(task: Task): void {
    this.taskService.toggleDone(task).subscribe(() => {
      task.done = !task.done;
    });
  }

  onDelete(id: number): void {
    this.taskService.deleteTask(id).subscribe(() => {
      this.tasks = this.tasks.filter((t) => t.id !== id);
    });
  }
}
