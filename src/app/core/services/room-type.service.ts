import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoomType, RoomTypeRequest } from '../models/room-type.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RoomTypeService {
  private readonly url = `${environment.apiUrl}/room-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<RoomType[]> {
    return this.http.get<RoomType[]>(this.url);
  }

  create(roomType: RoomTypeRequest): Observable<RoomType> {
    return this.http.post<RoomType>(this.url, roomType);
  }
}
