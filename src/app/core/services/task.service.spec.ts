import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task } from '../../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const mockTasks: Task[] = [
    { id: 1, title: 'Write tests', priority: 2, done: false },
    { id: 2, title: 'Review PR', priority: 3, done: true }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Fails the test if any request was made but not asserted on - keeps mocks honest
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should GET tasks from /api/tasks', () => {
    service.getTasks().subscribe((tasks) => {
      expect(tasks).toEqual(mockTasks);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);
  });

  it('should POST a new task', () => {
    const newTask = { title: 'New one', priority: 1 as const, done: false };
    const created: Task = { id: 3, ...newTask };

    service.addTask(newTask).subscribe((task) => {
      expect(task).toEqual(created);
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTask);
    req.flush(created);
  });

  it('should DELETE a task by id', () => {
    service.deleteTask(1).subscribe();

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should PATCH done status when toggling', () => {
    const task = mockTasks[0];

    service.toggleDone(task).subscribe();

    const req = httpMock.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ done: true });
    req.flush({ ...task, done: true });
  });

  it('should propagate an HTTP error to the subscriber', () => {
    let capturedError: unknown;

    service.getTasks().subscribe({
      next: () => fail('expected an error, not a value'),
      error: (err) => (capturedError = err)
    });

    const req = httpMock.expectOne('/api/tasks');
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

    expect(capturedError).toBeTruthy();
  });
});
