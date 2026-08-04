import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Rejects titles that are only whitespace, even though Validators.required allows them. */
export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value ?? '') as string;
    const isWhitespaceOnly = value.trim().length === 0 && value.length > 0;
    return isWhitespaceOnly ? { whitespace: true } : null;
  };
}
