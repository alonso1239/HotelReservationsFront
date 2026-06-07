export interface Room {
  id: number;
  numberRoom: string;
  roomTypeName: string;
  price: number;
  available: boolean;
}

export interface RoomRequest {
  numberRoom: string;
  roomTypeId: number;
  price: number;
}
