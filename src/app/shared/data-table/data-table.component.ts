import { Component, contentChildren, effect, input, viewChild } from '@angular/core';
import { MatColumnDef, MatTable, MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-data-table',
  imports: [MatTableModule],
  template: `
    <table mat-table [dataSource]="dataSource()" class="full-width">
      <ng-content></ng-content>
      <tr mat-header-row *matHeaderRowDef="columns()"></tr>
      <tr mat-row *matRowDef="let row; columns: columns()"></tr>
    </table>
  `,
  styles: [
    `
      .full-width {
        width: 100%;
      }
    `,
  ],
})
export class DataTableComponent {
  private readonly table = viewChild.required<MatTable<unknown>>(MatTable);
  private readonly columnDefs = contentChildren(MatColumnDef);

  public readonly dataSource = input.required<readonly unknown[]>();
  public readonly columns = input.required<readonly string[]>();

  private readonly initData = effect(() => {
    this.columnDefs().forEach((def) => this.table().addColumnDef(def));
  });
}
