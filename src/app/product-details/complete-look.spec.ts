import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { ProductDetailsComponent } from './product-details.component';
import { ProductApiService } from '../products/product-api.service';
import { CartService } from '../cart/cart.service';
import { WishlistService } from '../wishlist/wishlist.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Complete the Look cart', () => {
  it('adds the selected product and only navigates to checkout after cart success', () => {
    const product: ProductCatalogItem = { id: 'selected', name: 'Selected', category: 'Sarees', subcategory: 'Sarees', audience: 'women', ageRange: null, price: 1000, discount: 10, size: ['One Size'], color: ['Red'], material: 'Cotton', occasion: ['Wedding'], tags: [], stock: 2, rating: 4.5, image: '/images/catalogue-saree.jpg' };
    const cart = { add: jasmine.createSpy('add'), buyNow: jasmine.createSpy('buyNow') };
    TestBed.configureTestingModule({ imports: [ProductDetailsComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: 'selected' })) } }, { provide: ProductApiService, useValue: { getProducts: () => of([product]), getProduct: () => of(product), getCompleteLook: () => of({ products: [] }) } }, { provide: CartService, useValue: cart }, { provide: WishlistService, useValue: { has: () => false } }] });
    const component = TestBed.createComponent(ProductDetailsComponent).componentInstance;
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.addToCart(); expect(cart.add.calls.mostRecent().args[0].id).toBe('selected');
    component.buyNow(); expect(navigate).not.toHaveBeenCalled(); cart.buyNow.calls.mostRecent().args[1]();
    expect(navigate).toHaveBeenCalledWith(['/checkout']);
    product.stock = 0; cart.add.calls.reset(); cart.buyNow.calls.reset(); component.addToCart(); component.buyNow(); expect(cart.add).not.toHaveBeenCalled(); expect(cart.buyNow).not.toHaveBeenCalled();
  });
  it('adds each currently in-stock product only once, including the base product', () => {
    const make = (id: string, stock: number): ProductCatalogItem => ({ id, name: id, category: 'Sarees', subcategory: 'Sarees', audience: 'women', ageRange: null, price: 1000, discount: 10, size: ['One Size'], color: ['Red'], material: 'Cotton', occasion: ['Wedding'], tags: [], stock, rating: 4.5, image: '/images/catalogue-saree.jpg' });
    const base = make('base', 2); const match = make('match', 2); const gone = make('gone', 0);
    const items = new Map([base, match, gone].map((item) => [item.id, item]));
    const card = (item: ProductCatalogItem) => ({ id: item.id, name: item.name, category: item.subcategory, price: item.price, rating: item.rating, image: item.image, imageAlt: item.name, stock: item.stock, reason: 'Match' });
    const cart = { addMissing: jasmine.createSpy('addMissing').and.returnValue(of(2)) };
    TestBed.configureTestingModule({ imports: [ProductDetailsComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: 'base' })) } }, { provide: ProductApiService, useValue: { getProducts: () => of([]), getProduct: (id: string) => of(items.get(id)), getCompleteLook: () => of({ products: [card(match), card(match), card(gone)] }) } }, { provide: CartService, useValue: cart }, { provide: WishlistService, useValue: { has: () => false, toggle: () => {} } }] });
    const component = TestBed.createComponent(ProductDetailsComponent).componentInstance;
    expect(component.completeLook.map((item) => item.id)).toEqual(['match']);
    component.addCompleteLook();
    expect(cart.addMissing).toHaveBeenCalledTimes(1);
    expect(cart.addMissing.calls.mostRecent().args[0].map((item: { id: string }) => item.id)).toEqual(['base', 'match']);
  });
  it('recalculates outfit totals on swap and rejects swaps over budget', () => {
    const base = { id: 'base', name: 'Base', category: 'Sarees', price: 500, rating: 4, image: '/x', imageAlt: 'Base', stock: 2 };
    const cheap = { ...base, id: 'cheap', price: 100 }; const replacement = { ...base, id: 'replacement', price: 200 }; const expensive = { ...base, id: 'expensive', price: 400 };
    TestBed.configureTestingModule({ imports: [ProductDetailsComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({})) } }, { provide: ProductApiService, useValue: { getProducts: () => of([]) } }, { provide: CartService, useValue: {} }, { provide: WishlistService, useValue: {} }] });
    const component = TestBed.createComponent(ProductDetailsComponent).componentInstance;
    component.outfit = { base, budget: 800, source: 'local', slots: [{ label: 'Bag', selectedId: 'cheap', options: [cheap, replacement, expensive] }] };
    const select = document.createElement('select'); for (const item of [cheap, replacement, expensive]) { const option = document.createElement('option'); option.value = item.id; select.appendChild(option); }
    select.value = 'replacement'; component.swapOutfit(0, { target: select } as unknown as Event); expect(component.outfitTotal).toBe(700);
    select.value = 'expensive'; component.swapOutfit(0, { target: select } as unknown as Event); expect(component.outfitTotal).toBe(700); expect(component.outfitMessage).toContain('budget');
  });
});
