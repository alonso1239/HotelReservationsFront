import { Routes } from '@angular/router';
import { RoomManagerComponent } from './features/room-manager/room-manager.component';
import { ReservationManagerComponent } from './features/reservation-manager/reservation-manager.component';
import { RoomTypeManagerComponent } from './features/room-type-manager/room-type-manager.component';

export const routes: Routes = [
  { path: '', redirectTo: 'room-types', pathMatch: 'full' },
  { path: 'room-types', component: RoomTypeManagerComponent },
  { path: 'rooms', component: RoomManagerComponent },
  { path: 'reservations', component: ReservationManagerComponent },
];
