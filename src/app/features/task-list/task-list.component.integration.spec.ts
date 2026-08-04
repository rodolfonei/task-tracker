import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TaskListComponent } from './task-list.component';
import { Task } from '../../models/task.model';

/**
 * Integration test: TaskListComponent + real TaskItemComponent children,
 * with only the HTTP layer mocked. This exercises the actual data flow -
 * service call -> component state -> child rendering -> child event ->
 * component update -> re-render - rather than mocking collaborators away.
 */
describe('TaskListComponent (integration)', () => {
  let fixture: ComponentFixture<TaskListComponent>;
  let httpMock: HttpTestingController;

  const mockTasks: Task[] = [
    { id: 1, title: 'Write tests', priority: 2, done: false },
    { id: 2, title: 'Review PR', priority: 3, done: true }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskListComponent, HttpClientTestingModule],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should render one <app-task-item> per task returned from the API', () => {
    fixture.detectChanges(); // ngOnInit fires the GET

    httpMock.expectOne('/api/tasks').flush(mockTasks);
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.css('app-task-item'));
    expect(items.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Write tests');
    expect(fixture.nativeElement.textContent).toContain('Review PR');
  });

  it('should remove the corresponding row when a child emits delete', () => {
    fixture.detectChanges();
    httpMock.expectOne('/api/tasks').flush(mockTasks);
    fixture.detectChanges();

    const firstDeleteButton = fixture.debugElement.queryAll(By.css('.delete-btn'))[0];
    firstDeleteButton.nativeElement.click();

    httpMock.expectOne('/api/tasks/1').flush(null);
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.css('app-task-item'));
    expect(items.length).toBe(1);
    expect(fixture.nativeElement.textContent).not.toContain('Write tests');
  });

  it('should show the error message if the initial GET fails', () => {
    fixture.detectChanges();

    httpMock.expectOne('/api/tasks').flush('boom', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not load tasks');
  });
});
