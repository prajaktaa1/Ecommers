import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../api-config';
import type { WishlistItem } from '../models/wishlist-item.model';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly apiUrl = `${API_BASE_URL}/api/wishlist`;
  readonly items = signal<WishlistItem[]>([]);
  readonly count = computed(() => this.items().length);

  constructor() {
    effect(() => {
      if (this.authService.isLoggedIn()) this.load();
      else this.items.set([]);
    }, { allowSignalWrites: true });
  }

  load(): void {
    if (!this.isAuthenticated()) return;
    this.http.get<WishlistItem[]>(this.apiUrl).subscribe({ next: (items) => this.items.set(items) });
  }

  has(id: string): boolean {
    return this.items().some((item) => item.id === id);
  }

  toggle(item: WishlistItem): void {
    this.has(item.id) ? this.remove(item.id) : this.add(item);
  }

  remove(id: string): void {
    if (!this.isAuthenticated()) return;
    this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(id)}`).subscribe({
      next: () => this.items.update((items) => items.filter((item) => item.id !== id))
    });
  }

  clear(): void {
    if (!this.items().length || !this.isAuthenticated()) return;
    forkJoin(this.items().map((item) => this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(item.id)}`))).subscribe({
      next: () => this.items.set([])
    });
  }

  private add(item: WishlistItem): void {
    if (!this.isAuthenticated()) return;
    this.http.post<WishlistItem>(`${this.apiUrl}/${encodeURIComponent(item.id)}`, {}).subscribe({
      next: (savedItem) => this.items.update((items) => items.some((saved) => saved.id === savedItem.id) ? items : [savedItem, ...items])
    });
  }

  private isAuthenticated(): boolean {
    if (this.authService.isAuthenticated()) return true;
    void this.router.navigate(['/login']);
    return false;
  }
}
