import { Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../api-config';

export interface SavedAddress {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  addresses: SavedAddress[];
}

export type AddressPayload = Omit<SavedAddress, 'id'>;

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = `${API_BASE_URL}/api/profile`;
  readonly profile = signal<Profile | null>(null);

  constructor() {
    effect(() => {
      if (this.auth.isLoggedIn()) this.load().subscribe({ error: () => this.profile.set(null) });
      else this.profile.set(null);
    }, { allowSignalWrites: true });
  }

  load(): Observable<Profile> {
    return this.http.get<Profile>(this.apiUrl).pipe(tap((profile) => this.profile.set(profile)));
  }

  updateProfile(payload: Pick<Profile, 'fullName' | 'phone'>): Observable<Profile> {
    return this.http.patch<Profile>(this.apiUrl, payload).pipe(tap((profile) => this.profile.set(profile)));
  }

  addAddress(payload: AddressPayload): Observable<SavedAddress> {
    return this.http.post<SavedAddress>(`${this.apiUrl}/addresses`, payload).pipe(tap(() => this.load().subscribe()));
  }

  updateAddress(id: string, payload: Partial<AddressPayload>): Observable<SavedAddress> {
    return this.http.patch<SavedAddress>(`${this.apiUrl}/addresses/${id}`, payload).pipe(tap(() => this.load().subscribe()));
  }

  removeAddress(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/addresses/${id}`).pipe(tap(() => this.load().subscribe()));
  }
}
