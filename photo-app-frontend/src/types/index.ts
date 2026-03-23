export type UserRole = 'admin' | 'promotor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAdmin: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Photo {
  id: string;
  url: string;
  thumbnailUrl?: string;
  qrUrl: string;
  createdAt: string;
}

export interface PhotosResponse {
  photos: Photo[];
  total: number;
  totalFiltered: number;
}

export interface UploadPhotoResponse {
  id: string;
  url: string;
  qrCode: string;
}

export interface LogEntry {
  id: string;
  ip: string;
  route: string;
  method: string;
  status: number;
  event: string;
  createdAt: string;
}

export interface LogsResponse {
  logs: LogEntry[];
}

export interface ReviewLocationState {
  compositeUrl: string;
  compositeBlob: Blob | null;
}

export interface DoneLocationState {
  photoId: string;
  qrUrl: string;
}

export interface PhotoFilters {
  dateFrom: string;
  dateTo: string;
  timeFrom: string;
  timeTo: string;
}
