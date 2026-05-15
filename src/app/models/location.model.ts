export interface Location {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface LocationCreate {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}
