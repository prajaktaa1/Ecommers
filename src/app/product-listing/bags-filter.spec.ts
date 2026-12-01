import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Bags catalogue', () => {
  it('shows eight categories, filters each View All, and preserves search and sort', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Bags' }));
    const categories = ['Handbags', 'Sling Bags', 'Tote Bags', 'Shoulder Bags', 'Clutches', 'Backpacks', 'Wallets', 'Laptop Bags'];
    const products: ProductCatalogItem[] = categories.flatMap((subcategory) => [1, 2].map((n) => ({ id: `${subcategory}-${n}`, name: `${subcategory}-${n}`, category: 'Bags', subcategory, audience: 'women', ageRange: null, price: n * 500, discount: 10, size: ['One Size'], color: ['Black'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 5, rating: 4.3, image: '/images/bag.jpg' })));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.bag-edits a').length).toBe(8);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(16);
    expect(component.bagSections.map((group) => group.products.length)).toEqual(Array(8).fill(2));
    for (const subcategory of categories) {
      params.next(convertToParamMap({ category: 'Bags', subcategory }));
      expect(component.displayProducts.length).toBe(2);
      expect(component.bagSections[0].label).toBe(subcategory);
    }
    params.next(convertToParamMap({ category: 'Bags', subcategory: 'Tote Bags' }));
    component.sortOption = 'price-high';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1000, 500]);
    params.next(convertToParamMap({ category: 'Bags', q: 'Tote Bags-1' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Tote Bags-1']);
    params.next(convertToParamMap({ category: 'Beauty' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.bag-edits')).toBeNull();
  });
});
