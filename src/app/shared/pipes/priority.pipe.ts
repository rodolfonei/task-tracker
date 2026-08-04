import { Pipe, PipeTransform } from '@angular/core';
import { Priority } from '../../models/task.model';

const LABELS: Record<Priority, string> = {
  1: 'Low',
  2: 'Medium',
  3: 'High'
};

@Pipe({
  name: 'priority',
  standalone: true
})
export class PriorityPipe implements PipeTransform {
  transform(value: Priority): string {
    return LABELS[value] ?? 'Unknown';
  }
}
