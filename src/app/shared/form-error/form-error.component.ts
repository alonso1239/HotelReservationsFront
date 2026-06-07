import { Component, computed, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { switchMap, startWith } from 'rxjs';

@Component({
  selector: 'app-form-error',
  template: `
    @if (visible()) {
      <p class="form-error">{{ message() }}</p>
    }
  `,
  styles: [`
    .form-error {
      color: #f44336;
      font-size: 12px;
      margin: -4px 0 4px 0;
    }
  `],
})
export class FormErrorComponent {
  public readonly group        = input.required<AbstractControl>();
  public readonly error        = input.required<string>();
  public readonly message      = input.required<string>();
  public readonly touchControl = input<AbstractControl | null>(null);

  private readonly status = toSignal(
    toObservable(this.group).pipe(
      switchMap(g => g.statusChanges.pipe(startWith(g.status)))
    )
  );

  protected readonly visible = computed(() => {
    this.status();
    const g   = this.group();
    const ref = this.touchControl();
    return g.hasError(this.error()) && (ref ? ref.touched : g.touched);
  });
}
