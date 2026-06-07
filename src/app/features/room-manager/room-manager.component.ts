import { Component, computed, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RoomTypeService } from '../../core/services/room-type.service';
import { RoomService } from '../../core/services/room.service';
import { Room, RoomRequest } from '../../core/models/room.model';
import { notBlank } from '../../shared/validators';
import { rxResource } from '@angular/core/rxjs-interop';
import { TextInputComponent } from '../../shared/text-input/text-input.component';
import { SelectInputComponent, SelectOption } from '../../shared/select-input/select-input.component';
import { FormCardComponent } from '../../shared/form-card/form-card.component';
import { TableCardComponent } from '../../shared/table-card/table-card.component';
import { DataTableComponent } from '../../shared/data-table/data-table.component';

@Component({
  selector: 'app-room-manager',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    TextInputComponent,
    SelectInputComponent,
    FormCardComponent,
    TableCardComponent,
    DataTableComponent,
  ],
  templateUrl: './room-manager.component.html',
  styleUrl: './room-manager.component.css',
})
export class RoomManagerComponent {
  @ViewChild(FormGroupDirective) formDirective!: FormGroupDirective;

  private fb = inject(FormBuilder);
  private roomService = inject(RoomService);
  private roomTypeService = inject(RoomTypeService);
  private snackBar = inject(MatSnackBar);

  protected readonly displayedColumns = ['numberRoom', 'roomTypeName', 'price', 'available', 'actions'];

  protected readonly form = this.fb.group({
    numberRoom: new FormControl<string>('', { validators: [notBlank, Validators.maxLength(20)], nonNullable: true }),
    roomTypeId: new FormControl<number | null>(null, Validators.required),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(99999999.99)]),
  });

  protected readonly roomsResource = rxResource({
    stream: () => this.roomService.getAll(),
  });

  protected readonly roomTypesResource = rxResource({
    stream: () => this.roomTypeService.getAll(),
  });

  protected readonly roomTypeOptions = computed<SelectOption[]>(() =>
    (this.roomTypesResource.value() ?? []).map(t => ({ value: t.id, label: t.name }))
  );

  protected onSubmit(): void {
    if (this.form.invalid) return;
    const { numberRoom, roomTypeId, price } = this.form.getRawValue();
    const payload: RoomRequest = { numberRoom, roomTypeId: roomTypeId!, price: price! };
    this.roomService.create(payload).subscribe({
      next: () => {
        this.snackBar.open('Habitación registrada', 'Cerrar', { duration: 3000 });
        this.formDirective.resetForm();
        this.roomsResource.reload();
      },
    });
  }

  protected toggleAvailability(room: Room): void {
    this.roomService.updateAvailability(room.id, !room.available).subscribe({
      next: () => {
        this.snackBar.open('Disponibilidad actualizada', 'Cerrar', { duration: 3000 });
        this.roomsResource.reload();
      },
    });
  }
}
