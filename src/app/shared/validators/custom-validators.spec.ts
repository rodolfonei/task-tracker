import { FormControl } from '@angular/forms';
import { noWhitespaceValidator } from './custom-validators';

describe('noWhitespaceValidator', () => {
  const validator = noWhitespaceValidator();

  it('returns null for a normal value', () => {
    const control = new FormControl('Buy milk');
    expect(validator(control)).toBeNull();
  });

  it('returns null for an empty string (let Validators.required handle that case)', () => {
    const control = new FormControl('');
    expect(validator(control)).toBeNull();
  });

  it('returns a whitespace error for a string of only spaces', () => {
    const control = new FormControl('   ');
    expect(validator(control)).toEqual({ whitespace: true });
  });
});
