import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../api-config';

interface AuthUser {
  id: string;
  fullName: string;
  email: string;
}

interface AuthResponse {
  message: string;
  accessToken: string;
  user: AuthUser;
}

export type MobileLoginResponse = AuthResponse | { requiresRegistration: true };

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${API_BASE_URL}/api/auth`;
  private readonly tokenKey = 'shopai_access_token';
  readonly isLoggedIn = signal(this.hasStoredToken());

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, payload);
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, payload);
  }

  mobileLogin(phone: string, details?: { fullName: string; email?: string }): Observable<MobileLoginResponse> {
    return this.http.post<MobileLoginResponse>(`${this.apiUrl}/mobile-login`, { phone, ...details });
  }

  storeToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.isLoggedIn.set(true);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).role === 'admin';
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.isLoggedIn.set(false);
    void this.router.navigateByUrl('/login');
  }

  private hasStoredToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }
}
