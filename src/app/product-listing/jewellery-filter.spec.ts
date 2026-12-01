import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Jewellery catalogue', () => {
  it('shows all categories and filters each View All without affecting sorting or search', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Jewellery' }));
    const categories = ['Gold Jewellery', 'Silver Jewellery', 'Diamond Jewellery', 'Earrings', 'Necklaces', 'Bangles', 'Rings', 'Bridal Jewellery', 'Daily Wear Jewellery', 'Fashion Jewellery'];
    const products: ProductCatalogItem[] = categories.flatMap((subcategory) => [1, 2].map((n) => ({ id: `${subcategory}-${n}`, name: `${subcategory}-${n}`, category: 'Jewellery', subcategory, audience: 'women', ageRange: null, price: n * 500, discount: 10, size: ['One Size'], color: ['Gold tone'], material: 'Alloy', occasion: ['Everyday'], tags: [], stock: 5, rating: 4.3, image: '/images/catalogue-jewellery-set.jpg' })));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.jewellery-edits a').length).toBe(10);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(20);
    expect(component.jewellerySections.map((section) => section.products.length)).toEqual(Array(10).fill(2));
    for (const subcategory of categories) {
      params.next(convertToParamMap({ category: 'Jewellery', subcategory }));
      expect(component.displayProducts.length).toBe(2);
      expect(component.jewellerySections[0].label).toBe(subcategory);
    }
    params.next(convertToParamMap({ category: 'Jewellery', subcategory: 'Rings' }));
    component.sortOption = 'price-high';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1000, 500]);
    params.next(convertToParamMap({ category: 'Jewellery', q: 'Rings-1' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Earrings-1', 'Rings-1']);
    params.next(convertToParamMap({ category: 'Sarees' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.jewellery-edits')).toBeNull();
  });
});
