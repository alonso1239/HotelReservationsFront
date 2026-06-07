export interface Reservation {
  id: number;
  customerName: string;
  checkIn: string;
  checkOut: string;
  roomNumber: string;
  roomTypeName: string;
  price: number;
}

export interface ReservationRequest {
  customerName: string;
  checkIn: string;
  checkOut: string;
  roomId: number;
}
