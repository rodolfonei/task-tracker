import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TaskListComponent } from './task-list.component';
import { TaskService } from '../../core/services/task.service';
import { Task } from '../../models/task.model';

describe('TaskListComponent (unit, service mocked)', () => {
  let fixture: ComponentFixture<TaskListComponent>;
  let component: TaskListComponent;
  let taskServiceSpy: jasmine.SpyObj<TaskService>;

  const mockTasks: Task[] = [
    { id: 1, title: 'Write tests', priority: 2, done: false },
    { id: 2, title: 'Review PR', priority: 3, done: true }
  ];

  beforeEach(async () => {
    taskServiceSpy = jasmine.createSpyObj('TaskService', [
      'getTasks',
      'deleteTask',
      'toggleDone'
    ]);

    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
  });

  it('should load tasks on init', () => {
    taskServiceSpy.getTasks.and.returnValue(of(mockTasks));

    fixture.detectChanges(); // triggers ngOnInit

    expect(component.tasks).toEqual(mockTasks);
    expect(component.loading).toBeFalse();
  });

  it('should set error state when loading fails', () => {
    taskServiceSpy.getTasks.and.returnValue(throwError(() => new Error('network down')));

    fixture.detectChanges();

    expect(component.error).toBeTrue();
    expect(component.loading).toBeFalse();
  });

  it('should show the empty state when there are no tasks', () => {
    taskServiceSpy.getTasks.and.returnValue(of([]));

    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No tasks yet.');
  });

  it('should remove a task from the list after a successful delete', () => {
    taskServiceSpy.getTasks.and.returnValue(of(mockTasks));
    taskServiceSpy.deleteTask.and.returnValue(of(undefined));
    fixture.detectChanges();

    component.onDelete(1);

    expect(taskServiceSpy.deleteTask).toHaveBeenCalledWith(1);
    expect(component.tasks.map((t) => t.id)).toEqual([2]);
  });
});
