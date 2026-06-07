import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { BaseFieldDirective } from '../base-field.directive';

@Component({
  selector: 'app-date-input',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatDatepickerModule],
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput
             [matDatepicker]="picker"
             [formControl]="control()"
             [min]="min()"
             [max]="max()"
             readonly>
      <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
      <mat-datepicker #picker></mat-datepicker>
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`mat-form-field { width: 100%; }`],
})
export class DateInputComponent extends BaseFieldDirective {
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);

  protected override readonly defaultErrors: Record<string, string> = {
    required:           'Seleccione una fecha',
    matDatepickerMin:   'La fecha es anterior a la mínima permitida',
    matDatepickerMax:   'La fecha supera la máxima permitida',
    matDatepickerParse: 'Formato de fecha inválido',
  };
}
