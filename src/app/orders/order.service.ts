import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_BASE_URL } from '../api-config';
import type { WishlistItem } from '../models/wishlist-item.model';

export interface OrderLineItem extends WishlistItem {
  quantity: number;
}

export interface CheckoutAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ShopOrder {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: string;
  statusHistory?: { status: string; at: string }[];
  total: number;
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  paymentMethod: PaymentMethod | 'online';
  paymentStatus?: 'Pending' | 'Paid' | 'Failed';
  cardLast4?: string;
  demoTransactionId?: string;
  paidAt?: string;
  address: CheckoutAddress;
  items: OrderLineItem[];
}

export type PaymentMethod = 'cod' | 'card' | 'upi' | 'netbanking';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly apiUrl = `${API_BASE_URL}/api/orders`;
  readonly orders = signal<ShopOrder[]>([]);

  constructor() {
    effect(() => {
      if (this.authService.isLoggedIn()) this.load();
      else this.orders.set([]);
    }, { allowSignalWrites: true });
  }

  load(): void {
    if (!this.isAuthenticated()) return;
    this.http.get<ShopOrder[]>(this.apiUrl).subscribe({ next: (orders) => this.orders.set(orders) });
  }

  create(address: CheckoutAddress, paymentMethod: PaymentMethod, cardLast4?: string, couponCode?: string): Observable<ShopOrder> {
    return this.http.post<ShopOrder>(this.apiUrl, { address, paymentMethod, ...(cardLast4 ? { cardLast4 } : {}), ...(couponCode ? { couponCode } : {}) });
  }

  validateCoupon(code: string): Observable<{ code: string; subtotal: number; discount: number; total: number }> {
    return this.http.post<{ code: string; subtotal: number; discount: number; total: number }>(`${this.apiUrl}/coupon/validate`, { code });
  }

  getOrder(id: string): Observable<ShopOrder> {
    return this.http.get<ShopOrder>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  adminOrders(): Observable<ShopOrder[]> { return this.http.get<ShopOrder[]>(`${this.apiUrl}/admin/all`); }
  updateStatus(id: string, status: string): Observable<ShopOrder> { return this.http.patch<ShopOrder>(`${this.apiUrl}/admin/${encodeURIComponent(id)}/status`, { status }); }

  processDemoPayment(id: string): Observable<ShopOrder> {
    return this.http.post<ShopOrder>(`${this.apiUrl}/${encodeURIComponent(id)}/demo-payment`, {});
  }

  addToHistory(order: ShopOrder): void {
    this.orders.update((orders) => [order, ...orders]);
  }

  private isAuthenticated(): boolean {
    if (this.authService.isAuthenticated()) return true;
    void this.router.navigate(['/login']);
    return false;
  }
}
