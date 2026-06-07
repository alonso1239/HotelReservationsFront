import { Component, computed, inject, viewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ReservationService } from '../../core/services/reservation.service';
import { notBlank } from '../../shared/validators';
import { RoomService } from '../../core/services/room.service';
import { TextInputComponent } from '../../shared/text-input/text-input.component';
import { DateInputComponent } from '../../shared/date-input/date-input.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../shared/select-input/select-input.component';
import { FormCardComponent } from '../../shared/form-card/form-card.component';
import { TableCardComponent } from '../../shared/table-card/table-card.component';
import { FormErrorComponent } from '../../shared/form-error/form-error.component';
import { DataTableComponent } from '../../shared/data-table/data-table.component';

//TODO mover a un utilitario, para la version 2.0
function checkOutAfterCheckIn(group: AbstractControl): ValidationErrors | null {
  const checkIn = group.get('checkIn')?.value as Date | null;
  const checkOut = group.get('checkOut')?.value as Date | null;
  if (checkIn && checkOut && checkOut <= checkIn) {
    return { checkOutBeforeCheckIn: true };
  }
  return null;
}

function toISODate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

@Component({
  selector: 'app-reservation-manager',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    TextInputComponent,
    DateInputComponent,
    SelectInputComponent,
    FormCardComponent,
    TableCardComponent,
    FormErrorComponent,
    DataTableComponent,
  ],
  templateUrl: './reservation-manager.component.html',
  styleUrl: './reservation-manager.component.css',
})
export class ReservationManagerComponent {
  private readonly formDirective = viewChild.required(FormGroupDirective);

  private fb = inject(FormBuilder);
  private reservationService = inject(ReservationService);
  private roomService = inject(RoomService);
  private snackBar = inject(MatSnackBar);

  protected readonly today = new Date();
  protected readonly displayedColumns = [
    'customerName',
    'roomNumber',
    'roomTypeName',
    'checkIn',
    'checkOut',
    'price',
  ];

  protected readonly form = this.fb.group(
    {
      customerName: ['', [notBlank, Validators.maxLength(100)]],
      roomId: [null as number | null, Validators.required],
      checkIn: [null as Date | null, Validators.required],
      checkOut: [null as Date | null, Validators.required],
    },
    { validators: checkOutAfterCheckIn },
  );

  protected readonly reservations = computed(() => this.reservationsResource.value() ?? []);

  protected readonly reservationsResource = rxResource({
    stream: () => this.reservationService.getAll(),
  });

  private readonly roomsResource = rxResource({
    stream: () => this.roomService.getAll(),
  });

  protected readonly availableRooms = computed(() =>
    (this.roomsResource.value() ?? []).filter((r) => r.available),
  );

  protected readonly roomOptions = computed<SelectOption[]>(() =>
    this.availableRooms().map((r) => ({
      value: r.id,
      label: `${r.numberRoom} — ${r.roomTypeName} · S/. ${r.price}`,
    })),
  );

  private readonly checkInValue = toSignal(
    this.form.get('checkIn')!.valueChanges.pipe(startWith(null)),
  );

  protected readonly minCheckOut = computed(() => {
    const d = this.checkInValue() as Date | null;
    if (!d) return this.today;
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    return next;
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    this.reservationService
      .create({
        customerName: val.customerName!,
        roomId: val.roomId!,
        checkIn: toISODate(val.checkIn!),
        checkOut: toISODate(val.checkOut!),
      })
      .subscribe({
        next: () => {
          this.snackBar.open('Reserva registrada correctamente', 'Cerrar', { duration: 3000 });
          this.formDirective().resetForm();
          this.reservationsResource.reload();
        },
      });
  }
}
