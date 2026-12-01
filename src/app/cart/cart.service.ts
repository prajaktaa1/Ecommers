import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../api-config';
import type { WishlistItem } from '../models/wishlist-item.model';

export interface CartItem extends WishlistItem {
  itemId: string;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly apiUrl = `${API_BASE_URL}/api/cart`;
  readonly items = signal<CartItem[]>([]);
  readonly count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((total, item) => total + (item.price * item.quantity), 0));

  constructor() {
    effect(() => {
      if (this.authService.isLoggedIn()) this.load();
      else this.items.set([]);
    }, { allowSignalWrites: true });
  }

  load(): void {
    if (!this.isAuthenticated()) return;
    this.http.get<CartItem[]>(this.apiUrl).subscribe({ next: (items) => this.items.set(items) });
  }

  add(product: WishlistItem, onAdded?: () => void, onError?: (message: string) => void): void {
    if (!this.isAuthenticated()) return;
    this.http.post<CartItem>(this.apiUrl, { productId: product.id, quantity: 1 }).subscribe({ next: (item) => { this.upsert(item); onAdded?.(); }, error: (error) => onError?.(error.error?.message || 'Unable to add this product to your cart. Please try again.') });
  }

  buyNow(product: WishlistItem, onReady: () => void, onError?: (message: string) => void): void {
    if (!this.isAuthenticated()) return;
    this.http.get<CartItem[]>(this.apiUrl).subscribe({
      next: (items) => {
        this.items.set(items);
        const existing = items.find((item) => item.id === product.id);
        if (existing && existing.stock !== undefined && existing.stock < existing.quantity) onError?.('This product no longer has enough stock for your cart quantity.');
        else if (existing) onReady();
        else this.add(product, onReady, onError);
      },
      error: () => onError?.('Unable to load your cart. Please try again.')
    });
  }

  addMissing(products: WishlistItem[]): Observable<number> {
    if (!this.isAuthenticated()) return of(0);
    const unique = [...new Map(products.map((product) => [product.id, product])).values()];
    return this.http.get<CartItem[]>(this.apiUrl).pipe(
      tap((items) => this.items.set(items)),
      switchMap((items) => {
        const missing = unique.filter((product) => !items.some((item) => item.id === product.id));
        if (!missing.length) return of(0);
        return forkJoin(missing.map((product) => this.http.post<CartItem>(this.apiUrl, { productId: product.id, quantity: 1 }).pipe(tap((item) => this.upsert(item))))).pipe(map((added) => added.length));
      })
    );
  }

  increase(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    if (item) this.updateQuantity(item, item.quantity + 1);
  }

  decrease(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    if (!item) return;
    item.quantity === 1 ? this.remove(id) : this.updateQuantity(item, item.quantity - 1);
  }

  remove(id: string): void {
    const item = this.items().find((candidate) => candidate.id === id);
    if (!item || !this.isAuthenticated()) return;
    this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(item.itemId)}`).subscribe({ next: () => this.items.update((items) => items.filter((candidate) => candidate.id !== id)) });
  }

  clear(): void {
    if (!this.items().length || !this.isAuthenticated()) return;
    const deletions = this.items().map((item) => this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(item.itemId)}`));
    forkJoin(deletions).subscribe({ next: () => this.items.set([]) });
  }

  clearInMemory(): void {
    this.items.set([]);
  }

  private updateQuantity(item: CartItem, quantity: number): void {
    if (!this.isAuthenticated()) return;
    this.http.patch<CartItem>(`${this.apiUrl}/${encodeURIComponent(item.itemId)}`, { quantity }).subscribe({ next: (updatedItem) => this.upsert(updatedItem) });
  }

  private upsert(updatedItem: CartItem): void {
    this.items.update((items) => {
      const exists = items.some((item) => item.itemId === updatedItem.itemId);
      return exists ? items.map((item) => item.itemId === updatedItem.itemId ? updatedItem : item) : [updatedItem, ...items];
    });
  }

  private isAuthenticated(): boolean {
    if (this.authService.isAuthenticated()) return true;
    void this.router.navigate(['/login']);
    return false;
  }
}
