import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { AuthService } from '../auth/auth.service';
import { CartService } from '../cart/cart.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { AiStyleAssistantComponent } from './ai-style-assistant.component';
import { API_BASE_URL } from '../api-config';

@Component({ standalone: true, template: 'Login' })
class TestLoginComponent {}

describe('My Style route', () => {
  const myStyle = routes.find((route) => route.path === 'my-style')!;
  const configure = (signedIn: boolean) => TestBed.configureTestingModule({
    imports: [AiStyleAssistantComponent, TestLoginComponent],
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([myStyle, { path: 'login', component: TestLoginComponent }]),
      { provide: AuthService, useValue: { isAuthenticated: () => signedIn } },
      { provide: CartService, useValue: { add: () => {} } },
      { provide: WishlistService, useValue: { has: () => false, toggle: () => {} } }]
  });

  it('redirects signed-out visitors to login', async () => {
    configure(false);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/my-style', TestLoginComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Login');
  });

  it('renders the real stylist, submits the prompt and displays catalogue recommendations', async () => {
    configure(true);
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/my-style', AiStyleAssistantComponent);
    component.assistantForm.controls.prompt.setValue('Wedding saree under 5000');
    component.onSubmit();
    const request = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/api/ai/recommend`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.prompt).toBe('Wedding saree under 5000');
    const product = { id: 'real-sku', category: 'Sarees', name: 'Wedding Saree', price: 2000, rating: 4.5, image: '/product-images/sarees/bridal-saree-1.webp', imageAlt: 'Saree', reason: 'Matches the occasion' };
    request.flush({ prompt: 'Wedding saree under 5000', title: 'Wedding edit', reason: 'Selected from the catalogue', budget: 5000, totalPrice: 2000, budgetRemaining: 3000, budgetExceeded: false, notice: '', recommendedProducts: [product], alternatives: [], completeTheLook: [product], completeTheLookGroups: [{ title: 'Pairings', products: [product] }] });
    harness.detectChanges();
    const root = harness.routeNativeElement!;
    expect(root.textContent).toContain('Wedding edit');
    expect(root.textContent).toContain('Wedding Saree');
    expect(root.textContent).toContain('Complete the look');
    expect(root.querySelectorAll('app-product-card').length).toBe(2);
    expect(root.querySelector('a[routerlink="/try-on"]')?.getAttribute('href')).toBe('/try-on');
    TestBed.inject(HttpTestingController).verify();
  });
});
