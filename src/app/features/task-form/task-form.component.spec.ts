import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { TaskFormComponent } from './task-form.component';
import { TaskService } from '../../core/services/task.service';
import { Task } from '../../models/task.model';

describe('TaskFormComponent', () => {
  let fixture: ComponentFixture<TaskFormComponent>;
  let component: TaskFormComponent;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    taskServiceSpy = jasmine.createSpyObj('TaskService', ['addTask']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
      providers: [
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be invalid when title is empty', () => {
    component.form.patchValue({ title: '' });
    expect(component.form.invalid).toBeTrue();
  });

  it('should be invalid when title is only whitespace', () => {
    component.form.patchValue({ title: '   ' });
    expect(component.form.get('title')?.errors).toEqual({ whitespace: true });
  });

  it('should be valid with a real title and default priority', () => {
    component.form.patchValue({ title: 'Buy milk' });
    expect(component.form.valid).toBeTrue();
  });

  it('should not call the service when submit is invoked on an invalid form', () => {
    component.form.patchValue({ title: '' });

    component.submit();

    expect(taskServiceSpy.addTask).not.toHaveBeenCalled();
  });

  it('should call addTask with a trimmed title and navigate away on success', () => {
    const created: Task = { id: 1, title: 'Buy milk', priority: 1, done: false };
    taskServiceSpy.addTask.and.returnValue(of(created));

    component.form.patchValue({ title: '  Buy milk  ', priority: 1 });
    component.submit();

    expect(taskServiceSpy.addTask).toHaveBeenCalledWith({
      title: 'Buy milk',
      priority: 1,
      done: false
    });
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });
});
