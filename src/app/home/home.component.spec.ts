import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HomeComponent } from './home.component';
import { ProductApiService } from '../products/product-api.service';
import { ProductCatalogItem } from '../models/product-catalog.model';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { CartService } from '../cart/cart.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { authGuard } from '../auth/auth.guard';
import { AuthService } from '../auth/auth.service';
import { routes } from '../app.routes';

describe('Home catalogue sections', () => {
  it('loads products once and selects in-stock catalogue items for each rail', () => {
    const make = (subcategory: string, stock = 2): ProductCatalogItem => ({ id: subcategory, name: subcategory, category: 'Beauty', subcategory, audience: 'beauty', ageRange: null, price: 500, discount: 10, size: ['One'], color: ['Rose'], material: 'Demo', occasion: ['Everyday'], tags: [], stock, rating: 4.2, image: '/product-images/beauty/makeup-1.webp' });
    const products = [make('Makeup'), make('Skincare'), make('Fragrance'), make('Beauty Electronics'), make('Out of stock', 0)];
    const getProducts = jasmine.createSpy('getProducts').and.returnValue(of(products));
    TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), provideHttpClient(), { provide: ProductApiService, useValue: { getProducts } }] });
    const home = TestBed.createComponent(HomeComponent).componentInstance;
    expect(getProducts).toHaveBeenCalledTimes(1);
    expect(home.beautyProducts.map((item) => item.subcategory)).toEqual(['Makeup', 'Skincare', 'Fragrance', 'Beauty Electronics']);
    expect(home.trendingProducts.every((item) => item.stock > 0)).toBeTrue();
    expect(home.offerProducts.every((item) => item.stock > 0 && item.discount > 0)).toBeTrue();
  });

  it('does not repeat a beauty product matching multiple category keywords', () => {
    const product: ProductCatalogItem = { id: 'multi', name: 'Skincare Makeup', category: 'Beauty', subcategory: 'Makeup', audience: 'beauty', ageRange: null, price: 500, discount: 10, size: ['One'], color: ['Rose'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 2, rating: 4.2, image: '/product-images/beauty/makeup-1.webp' };
    TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), provideHttpClient(), { provide: ProductApiService, useValue: { getProducts: () => of([product]) } }] });
    const home = TestBed.createComponent(HomeComponent).componentInstance;
    expect(home.beautyProducts.map((item) => item.id)).toEqual(['multi']);
  });

  it('preserves home navigation and real product card actions', () => {
    const product: ProductCatalogItem = { id: 'real-sku', name: 'Test saree', category: 'Sarees', subcategory: 'Bridal Saree', audience: 'women', ageRange: null, price: 1000, discount: 10, size: ['Free Size'], color: ['Red'], material: 'Silk', occasion: ['Wedding'], tags: [], stock: 3, rating: 4.5, image: '/product-images/sarees/bridal-saree-1.webp' };
    const cart = { add: jasmine.createSpy('cartAdd') };
    const wishlist = { has: () => false, toggle: jasmine.createSpy('wishlistToggle') };
    TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), provideHttpClient(), { provide: ProductApiService, useValue: { getProducts: () => of([product]) } }, { provide: CartService, useValue: cart }, { provide: WishlistService, useValue: wishlist }] });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const href = (selector: string) => root.querySelector(selector)?.getAttribute('href') || '';
    expect(href('.hero__button--primary')).toBe('/products');
    expect(href('.hero__actions a:nth-child(2)')).toBe('/my-style');
    expect(href('.hero__actions a:nth-child(3)')).toBe('/try-on');
    expect(href('.home-ai-promo > a')).toBe('/my-style');
    expect(Array.from(root.querySelectorAll('.hero__categories a')).find((link) => link.textContent?.trim() === 'AI Stylist')?.getAttribute('href')).toBe('/my-style');
    expect(href('.home-ai-features a')).toBe('/try-on');
    expect(root.querySelectorAll('.home-ai-promo a[href="/try-on"]').length).toBe(1);
    expect(decodeURIComponent(href('.home-edit-grid--wedding a'))).toContain('category=Wedding&section=bridal-sarees');
    expect(new URL(href('.home-edit-grid--baby a'), 'http://localhost').searchParams.get('category')).toBe('Baby & Kids');
    const productCard = root.querySelector('app-product-card')!;
    (productCard.querySelector('.product-card__wishlist') as HTMLButtonElement).click();
    (productCard.querySelector('.product-card__cart') as HTMLButtonElement).click();
    expect(wishlist.toggle).toHaveBeenCalledWith(jasmine.objectContaining({ id: 'real-sku' }));
    expect(cart.add).toHaveBeenCalledWith(jasmine.objectContaining({ id: 'real-sku' }), undefined, jasmine.any(Function));
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    (productCard.querySelector('.product-card__details') as HTMLButtonElement).click();
    expect(navigate).toHaveBeenCalledWith(['/products', 'real-sku']);
  });

  it('keeps my-style protected and redirects signed-out users to login', () => {
    const authenticated = jasmine.createSpy('isAuthenticated').and.returnValue(false);
    TestBed.configureTestingModule({ providers: [provideRouter(routes), { provide: AuthService, useValue: { isAuthenticated: authenticated } }] });
    expect(routes.find((route) => route.path === 'my-style')?.canActivate).toContain(authGuard);
    const router = TestBed.inject(Router);
    const invoke = () => TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(router.serializeUrl(invoke() as import('@angular/router').UrlTree)).toBe('/login');
    authenticated.and.returnValue(true);
    expect(invoke()).toBeTrue();
  });
});
