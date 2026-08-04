import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TaskItemComponent } from './task-item.component';
import { Task } from '../../../models/task.model';

describe('TaskItemComponent', () => {
  let fixture: ComponentFixture<TaskItemComponent>;
  let component: TaskItemComponent;

  const mockTask: Task = { id: 1, title: 'Write tests', priority: 2, done: false };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskItemComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskItemComponent);
    component = fixture.componentInstance;
    component.task = mockTask;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the task title and mapped priority label', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.title')?.textContent).toContain('Write tests');
    expect(el.querySelector('.priority')?.textContent).toContain('Medium');
  });

  it('should apply the "done" class when task.done is true', () => {
    component.task = { ...mockTask, done: true };
    fixture.detectChanges();

    const li = fixture.debugElement.query(By.css('li'));
    expect(li.classes['done']).toBeTrue();
  });

  it('should emit delete with the task id when the delete button is clicked', () => {
    spyOn(component.delete, 'emit');

    fixture.debugElement.query(By.css('.delete-btn')).nativeElement.click();

    expect(component.delete.emit).toHaveBeenCalledWith(mockTask.id);
  });

  it('should emit toggle with the whole task when the checkbox changes', () => {
    spyOn(component.toggle, 'emit');

    const checkbox: HTMLInputElement = fixture.debugElement.query(
      By.css('input[type="checkbox"]')
    ).nativeElement;
    checkbox.dispatchEvent(new Event('change'));

    expect(component.toggle.emit).toHaveBeenCalledWith(mockTask);
  });
});
