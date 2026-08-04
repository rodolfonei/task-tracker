import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from '../../../models/task.model';
import { PriorityPipe } from '../../../shared/pipes/priority.pipe';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [PriorityPipe],
  template: `
    <li [class.done]="task.done">
      <input
        type="checkbox"
        [checked]="task.done"
        (change)="toggle.emit(task)"
        attr.aria-label="Mark {{ task.title }} done"
      />
      <span class="title">{{ task.title }}</span>
      <span class="priority">{{ task.priority | priority }}</span>
      <button class="delete-btn" (click)="delete.emit(task.id)">Delete</button>
    </li>
  `,
  styles: [
    `
      li {
        display: flex;
        gap: 0.5rem;
        align-items: center;
        padding: 0.5rem 0;
      }
      .done .title {
        text-decoration: line-through;
        color: #9aa5b1;
      }
      .priority {
        margin-left: auto;
        font-size: 0.8rem;
        color: #52606d;
      }
    `
  ]
})
export class TaskItemComponent {
  @Input({ required: true }) task!: Task;
  @Output() toggle = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<number>();
}
