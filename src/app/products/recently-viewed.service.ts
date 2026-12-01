import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../api-config';
import { AuthService } from '../auth/auth.service';
import { ProductCatalogItem } from '../models/product-catalog.model';
import { of, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RecentlyViewedService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  recordAndLoad(id: string) {
    if (!this.auth.isAuthenticated()) return of([] as ProductCatalogItem[]);
    const url = `${API_BASE_URL}/api/profile/recently-viewed`;
    return this.http.post<void>(`${url}/${encodeURIComponent(id)}`, {}).pipe(switchMap(() => this.http.get<ProductCatalogItem[]>(url)));
  }
}
