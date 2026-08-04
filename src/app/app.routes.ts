import { Routes } from '@angular/router';
import { TaskListComponent } from './features/task-list/task-list.component';
import { TaskFormComponent } from './features/task-form/task-form.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: TaskListComponent },
  { path: 'new', component: TaskFormComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
