import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { CartService } from './cart.service';
import { API_BASE_URL } from '../api-config';

describe('Complete look cart additions', () => {
  it('selects an existing cart product for Buy Now without increasing its quantity', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), { provide: AuthService, useValue: { isLoggedIn: signal(false), isAuthenticated: () => true } }] });
    const service = TestBed.inject(CartService); const http = TestBed.inject(HttpTestingController);
    const item = { id: 'existing', name: 'Existing', category: 'Test', price: 100, rating: 4, image: '/test.jpg', imageAlt: 'Existing' };
    const ready = jasmine.createSpy('ready'); service.buyNow(item, ready);
    http.expectOne(`${API_BASE_URL}/api/cart`).flush([{ ...item, itemId: 'one', quantity: 1 }]);
    expect(ready).toHaveBeenCalled(); expect(service.items()[0].quantity).toBe(1); http.verify();
  });
  it('checks the server cart and does not add duplicates', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), { provide: AuthService, useValue: { isLoggedIn: signal(false), isAuthenticated: () => true } }] });
    const service = TestBed.inject(CartService); const http = TestBed.inject(HttpTestingController);
    const item = (id: string) => ({ id, name: id, category: 'Test', price: 100, rating: 4, image: '/test.jpg', imageAlt: id });
    let count = -1;
    service.addMissing([item('existing'), item('new'), item('new')]).subscribe((value) => count = value);
    http.expectOne(`${API_BASE_URL}/api/cart`).flush([{ ...item('existing'), itemId: 'one', quantity: 2 }]);
    const post = http.expectOne(`${API_BASE_URL}/api/cart`);
    expect(post.request.body).toEqual({ productId: 'new', quantity: 1 });
    post.flush({ ...item('new'), itemId: 'two', quantity: 1 });
    expect(count).toBe(1);
    expect(service.items().find((entry) => entry.id === 'existing')?.quantity).toBe(2);
    http.verify();
  });
});
