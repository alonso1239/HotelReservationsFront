import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BaseFieldDirective } from '../base-field.directive';

export interface SelectOption {
  value: unknown;
  label: string;
}

@Component({
  selector: 'app-select-input',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <mat-select [formControl]="control()">
        @for (opt of options(); track opt.value) {
          <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
        }
      </mat-select>
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
    </mat-form-field>
  `,
  styles: [`mat-form-field { width: 100%; }`],
})
export class SelectInputComponent extends BaseFieldDirective {
  readonly options = input<SelectOption[]>([]);
  readonly hint = input('');

  protected override readonly defaultErrors: Record<string, string> = {
    required: 'Seleccione una opción',
  };
}
