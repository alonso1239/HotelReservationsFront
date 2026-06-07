import { Directive, computed, input } from '@angular/core';
import { FormControl, TouchedChangeEvent } from '@angular/forms';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { switchMap, startWith, merge, filter } from 'rxjs';

@Directive()
export abstract class BaseFieldDirective {
  readonly control = input.required<FormControl>();
  readonly label   = input.required<string>();
  readonly errors  = input<Record<string, string>>({});

  private readonly status = toSignal(
    toObservable(this.control).pipe(
      switchMap(ctrl => merge(
        ctrl.statusChanges,
        ctrl.events.pipe(filter(e => e instanceof TouchedChangeEvent))
      ).pipe(startWith(ctrl.status)))
    )
  );

  protected abstract readonly defaultErrors: Record<string, string>;

  protected readonly errorMessage = computed(() => {
    this.status();
    const ctrl = this.control();
    if (!ctrl.errors || !ctrl.touched) return null;
    const map = { ...this.defaultErrors, ...this.errors() };
    const key = Object.keys(ctrl.errors)[0];
    return map[key] ?? 'Campo inválido';
  });
}
