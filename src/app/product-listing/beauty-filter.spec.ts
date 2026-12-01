import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Beauty catalogue', () => {
  it('shows eight category cards and filters each View All while preserving search and sort', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Beauty' }));
    const categories = ['Skincare', 'Makeup', 'Fragrance', 'Hair Care', 'Bath & Body', 'Nail Care', 'Beauty Tools', 'Beauty Electronics'];
    const products: ProductCatalogItem[] = categories.flatMap((subcategory) => [1, 2].map((n) => ({ id: `${subcategory}-${n}`, name: `${subcategory}-${n}`, category: 'Beauty', subcategory, audience: 'beauty', ageRange: null, price: n * 500, discount: 10, size: ['50 ml'], color: ['White'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 5, rating: 4.3, image: '/images/catalogue-makeup.jpg' })));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.beauty-edits a').length).toBe(8);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(16);
    expect(component.beautySections.map((group) => group.products.length)).toEqual(Array(8).fill(2));
    for (const subcategory of categories) {
      params.next(convertToParamMap({ category: 'Beauty', subcategory }));
      expect(component.displayProducts.length).toBe(2);
      expect(component.beautySections[0].label).toBe(subcategory);
    }
    params.next(convertToParamMap({ category: 'Beauty', subcategory: 'Fragrance' }));
    component.sortOption = 'price-high';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1000, 500]);
    params.next(convertToParamMap({ category: 'Beauty', q: 'Fragrance-1' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Fragrance-1']);
    params.next(convertToParamMap({ category: 'Jewellery' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.beauty-edits')).toBeNull();
  });
});
