import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '../api-config';
import { ProductCatalogItem } from '../models/product-catalog.model';
export type LookProduct = ProductCatalogItem | { id: string; unavailable: true };
export interface SavedLook { id: string; name: string; explanation: string; createdAt: string; products: LookProduct[]; total: number; }
@Injectable({ providedIn: 'root' })
export class SavedLooksService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/api/saved-looks`;
  list() { return this.http.get<SavedLook[]>(this.url); }
  create(name: string, productIds: string[], explanation = '') { return this.http.post(this.url, { name, productIds, explanation }); }
  delete(id: string) { return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`); }
}
