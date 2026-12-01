import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '../api-config';
export interface ReviewList { count: number; average: number; reviews: { rating: number; text: string; createdAt: string }[]; }
@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly http = inject(HttpClient);
  private url(id: string) { return `${API_BASE_URL}/api/products/${encodeURIComponent(id)}/reviews`; }
  list(id: string) { return this.http.get<ReviewList>(this.url(id)); }
  eligible(id: string) { return this.http.get<{ id: string; orderNumber: string }[]>(`${this.url(id)}/eligible`); }
  create(id: string, payload: { orderId: string; rating: number; text: string }) { return this.http.post(this.url(id), payload); }
}
