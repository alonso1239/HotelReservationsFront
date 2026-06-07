import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BaseFieldDirective } from '../base-field.directive';

@Component({
  selector: 'app-text-input',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      <input matInput
             [formControl]="control()"
             [placeholder]="placeholder()"
             [type]="inputType()">
      @if (errorMessage()) {
        <mat-error>{{ errorMessage() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: [`mat-form-field { width: 100%; }`],
})
export class TextInputComponent extends BaseFieldDirective {
  readonly placeholder = input('');
  readonly inputType   = input('text');

  protected override readonly defaultErrors: Record<string, string> = {
    required:  'Campo requerido',
    min:       'El valor es menor al mínimo permitido',
    max:       'El valor supera el máximo permitido',
    minlength: 'El texto es demasiado corto',
    maxlength: 'Se excedió la longitud máxima permitida',
    email:     'Correo electrónico inválido',
    pattern:   'Formato inválido',
  };
}
