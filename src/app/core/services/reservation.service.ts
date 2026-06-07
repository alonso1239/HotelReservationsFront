import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation, ReservationRequest } from '../models/reservation.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly url = `${environment.apiUrl}/reservations`;

  constructor(private http: HttpClient) {}

  public getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.url);
  }

  public create(reservation: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.url, reservation);
  }
}
