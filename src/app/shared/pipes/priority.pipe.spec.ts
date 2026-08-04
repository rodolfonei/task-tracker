import { PriorityPipe } from './priority.pipe';

describe('PriorityPipe', () => {
  let pipe: PriorityPipe;

  beforeEach(() => {
    pipe = new PriorityPipe();
  });

  it('creates an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('maps 1 to "Low"', () => {
    expect(pipe.transform(1)).toBe('Low');
  });

  it('maps 2 to "Medium"', () => {
    expect(pipe.transform(2)).toBe('Medium');
  });

  it('maps 3 to "High"', () => {
    expect(pipe.transform(3)).toBe('High');
  });

  it('falls back to "Unknown" for an unexpected value', () => {
    // Simulates bad data reaching the template despite the type system
    expect(pipe.transform(99 as unknown as 1)).toBe('Unknown');
  });
});
