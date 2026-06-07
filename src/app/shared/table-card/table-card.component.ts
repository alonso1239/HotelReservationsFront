import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-table-card',
  imports: [MatCardModule],
  template: `
    <mat-card class="table-card">
      <mat-card-header>
        <mat-card-title>{{ title() }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        @if (loading()) {
          <p class="empty">Cargando...</p>
        } @else {
          <ng-content></ng-content>
          @if (empty()) {
            <p class="empty">{{ emptyMessage() }}</p>
          }
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      .empty {
        text-align: center;
        color: #9e9e9e;
        padding: 32px 0;
      }
    `,
  ],
})
export class TableCardComponent {
  public readonly title = input.required<string>();
  public readonly loading = input.required<boolean>();
  public readonly empty = input.required<boolean>();
  public readonly emptyMessage = input('No hay datos disponibles.');
}
