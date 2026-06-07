import { AbstractControl, ValidationErrors } from '@angular/forms';

export function notBlank(ctrl: AbstractControl): ValidationErrors | null {
  const v = ctrl.value as string | null;
  return !v || v.trim().length === 0 ? { required: true } : null;
}
