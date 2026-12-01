import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { ProductCatalogItem } from '../models/product-catalog.model';
import type { ProductCardItem } from '../product-card/product-card.component';
import { API_BASE_URL } from '../api-config';

export interface CompleteLookItem extends ProductCardItem { stock: number; reason: string; }
export interface OutfitItem extends ProductCardItem { stock: number; }
export interface OutfitResult { base: OutfitItem; budget: number | null; slots: { label: string; selectedId: string; options: OutfitItem[] }[]; source: string; }
export interface SearchIntent { category: string | null; subcategory: string | null; budget: number | null; color: string | null; material: string | null; occasion: string | null; age: number | null; rating: number | null; discount: number | null; keywords: string[]; }

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/api/products`;

  getProducts(): Observable<ProductCatalogItem[]> {
    return this.http.get<ProductCatalogItem[]>(this.apiUrl);
  }

  searchProducts(query: string): Observable<{ query: string; intent: SearchIntent; products: ProductCatalogItem[] }> {
    return this.http.get<{ query: string; intent: SearchIntent; products: ProductCatalogItem[] }>(`${this.apiUrl}/search`, { params: { q: query } });
  }

  getProduct(id: string): Observable<ProductCatalogItem> {
    return this.http.get<ProductCatalogItem>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  getCompleteLook(id: string): Observable<{ products: CompleteLookItem[] }> {
    return this.http.get<{ products: CompleteLookItem[] }>(`${API_BASE_URL}/api/ai/complete-the-look/${encodeURIComponent(id)}`);
  }
  buildOutfit(id: string, budget?: number): Observable<OutfitResult> {
    return this.http.get<OutfitResult>(`${API_BASE_URL}/api/ai/outfit-builder/${encodeURIComponent(id)}`, { params: budget ? { budget } : {} });
  }

  createProduct(product: ProductCatalogItem): Observable<ProductCatalogItem> {
    return this.http.post<ProductCatalogItem>(this.apiUrl, product);
  }

  updateProduct(id: string, product: ProductCatalogItem): Observable<ProductCatalogItem> {
    return this.http.put<ProductCatalogItem>(`${this.apiUrl}/${encodeURIComponent(id)}`, product);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  generateProductDescription(payload: { name: string; category: string; material: string; color: string[]; occasion: string[]; tags: string[] }): Observable<{ description: string }> {
    return this.http.post<{ description: string }>(`${API_BASE_URL}/api/ai/product-description`, payload);
  }
}
