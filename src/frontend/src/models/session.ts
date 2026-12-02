export interface Photo {
  data: string;
  name: string;
  mime: string;
}
export interface Target {
  id: string;
  score: number;
  shots: number[];
  photo: Photo | null;
}
export interface Session {
  id: string;
  date: string;
  distance: number;
  notes: string;
  targets: Target[];
}
