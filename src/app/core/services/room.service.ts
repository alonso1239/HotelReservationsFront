import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room, RoomRequest } from '../models/room.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly url = `${environment.apiUrl}/rooms`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Room[]> {
    return this.http.get<Room[]>(this.url);
  }

  create(room: RoomRequest): Observable<Room> {
    return this.http.post<Room>(this.url, room);
  }

  updateAvailability(id: number, available: boolean): Observable<Room> {
    return this.http.put<Room>(`${this.url}/${id}`, { available });
  }
}
