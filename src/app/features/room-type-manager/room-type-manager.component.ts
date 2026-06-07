import { Component, inject, viewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { rxResource } from '@angular/core/rxjs-interop';
import { RoomTypeService } from '../../core/services/room-type.service';
import { RoomTypeRequest } from '../../core/models/room-type.model';
import { notBlank } from '../../shared/validators';
import { TextInputComponent } from '../../shared/text-input/text-input.component';
import { FormCardComponent } from '../../shared/form-card/form-card.component';
import { TableCardComponent } from '../../shared/table-card/table-card.component';
import { DataTableComponent } from '../../shared/data-table/data-table.component';

@Component({
  selector: 'app-room-type-manager',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    TextInputComponent,
    FormCardComponent,
    TableCardComponent,
    DataTableComponent,
  ],
  templateUrl: './room-type-manager.component.html',
  styleUrl: './room-type-manager.component.css',
})
export class RoomTypeManagerComponent {
  private readonly formDirective = viewChild.required(FormGroupDirective);

  private readonly roomTypeService = inject(RoomTypeService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);

  protected readonly displayedColumns = ['name', 'description'];

  protected readonly form = this.fb.group({
    name: new FormControl<string>('', { validators: [notBlank, Validators.maxLength(20)], nonNullable: true }),
    description: new FormControl<string>('', { validators: Validators.maxLength(100), nonNullable: true }),
  });

  protected readonly roomTypesResource = rxResource({
    stream: () => this.roomTypeService.getAll(),
  });

  protected onSubmit(): void {
    if (this.form.invalid) return;
    const payload: RoomTypeRequest = this.form.getRawValue();
    this.roomTypeService.create(payload).subscribe({
      next: () => {
        this.snackBar.open('Tipo de habitación registrado', 'Cerrar', { duration: 3000 });
        this.formDirective().resetForm();
        this.roomTypesResource.reload();
      },
    });
  }
}
