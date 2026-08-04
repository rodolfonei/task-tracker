import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { noWhitespaceValidator } from '../../shared/validators/custom-validators';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Title
        <input type="text" formControlName="title" />
      </label>
      @if (form.get('title')?.invalid && form.get('title')?.touched) {
        <p class="error">Please enter a valid title.</p>
      }

      <label>
        Priority
        <select formControlName="priority">
          <option [value]="1">Low</option>
          <option [value]="2">Medium</option>
          <option [value]="3">High</option>
        </select>
      </label>

      <button type="submit" [disabled]="form.invalid">Add task</button>
    </form>
  `
})
export class TaskFormComponent {
  form = this.fb.group({
    title: ['', [Validators.required, noWhitespaceValidator()]],
    priority: [2, [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router
  ) {}

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    const { title, priority } = this.form.getRawValue();
    this.taskService
      .addTask({ title: title!.trim(), priority: priority as 1 | 2 | 3, done: false })
      .subscribe(() => this.router.navigate(['/']));
  }
}
