import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Saree category filters', () => {
  it('shows the saree heading and subtitle only for the Sarees category', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Sarees' }));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of([]) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Sarees for Every Occasion');
    expect(fixture.nativeElement.querySelector('.product-listing__subtitle').textContent).toContain('Explore Banarasi');
    expect(fixture.nativeElement.querySelectorAll('.saree-edits a').length).toBe(10);
    params.next(convertToParamMap({ category: 'Beauty' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Shop sarees by style"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('.product-listing__subtitle')).toBeNull();
  });
  it('filters each View All link without losing the category', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Sarees' }));
    const product = (subcategory: string): ProductCatalogItem => ({ id: subcategory, name: subcategory, category: 'Sarees', subcategory, audience: 'women', ageRange: null, price: 1000, discount: 10, size: ['Free Size'], color: ['Blue'], material: 'Cotton', occasion: ['Everyday'], tags: [], stock: 2, rating: 4.5, image: '/test.jpg' });
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of([product('Banarasi Saree'), product('Cotton Saree'), product('Silk Saree'), product('Organza Saree')]) } }] });
    const component = TestBed.createComponent(ProductListingComponent).componentInstance;
    for (const [filter, expected] of [['Banarasi Saree', 1], ['Cotton Saree', 1], ['silk-organza', 2]] as const) {
      params.next(convertToParamMap({ category: 'Sarees', subcategory: filter }));
      expect(component.displayProducts.length).toBe(expected);
    }
  });
  it('groups every matching product, including legacy sarees, and respects search and sort', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Sarees' }));
    const product = (id: string, subcategory: string, price: number, category = 'Sarees'): ProductCatalogItem => ({ id, name: id, category, subcategory, audience: 'women', ageRange: null, price, discount: 10, size: ['Free Size'], color: ['Blue'], material: 'Cotton', occasion: ['Everyday'], tags: [], stock: 2, rating: 4.5, image: '/test.jpg' });
    const products = [product('blue', 'Banarasi Saree', 2000), product('green', 'Banarasi Saree', 1000), product('cotton', 'Cotton Saree', 1200), product('silk', 'Silk Saree', 1800), product('organza', 'Organza Saree', 1500), product('legacy', 'Sarees', 1700, 'Women'), product('kurti', 'Kurtis', 800, 'Women')];
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section').length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(6);
    expect(component.sareeSections.map((group) => group.products.length)).toEqual([2, 1, 2, 1]);
    expect(component.sareeSections.flatMap((group) => group.products).length).toBe(6);
    component.sortOption = 'price-low';
    expect(component.sareeSections[0].products.map((item) => item.id)).toEqual(['green', 'blue']);
    params.next(convertToParamMap({ category: 'Sarees', q: 'blue' }));
    expect(component.sareeSections.flatMap((group) => group.products).map((item) => item.id)).toEqual(['blue']);
    params.next(convertToParamMap({ category: 'Sarees', subcategory: 'silk-organza' }));
    expect(component.sareeSections.flatMap((group) => group.products).map((item) => item.id)).toEqual(['organza', 'silk']);
  });
  it('filters and groups every additional saree category', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Sarees' }));
    const categories = ['Georgette', 'Chiffon', 'Net', 'Bridal', 'Party Wear', 'Printed', 'Designer'];
    const products: ProductCatalogItem[] = categories.map((category) => ({ id: category, name: category, category: 'Sarees', subcategory: `${category} Saree`, audience: 'women', ageRange: null, price: 1000, discount: 10, size: ['Free Size'], color: ['Blue'], material: 'Fabric', occasion: ['Everyday'], tags: [], stock: 2, rating: 4.5, image: '/test.jpg' }));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const component = TestBed.createComponent(ProductListingComponent).componentInstance;
    expect(component.sareeSections.map((group) => group.products.length)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    for (const category of categories) {
      params.next(convertToParamMap({ category: 'Sarees', subcategory: `${category} Saree` }));
      expect(component.displayProducts.map((item) => item.id)).toEqual([category]);
      expect(component.sareeSections[0].label).toBe(`${category} Sarees`);
    }
  });
});
