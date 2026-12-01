import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';

describe('Natural-language search results', () => {
  it('shows interpreted chips and only in-stock API matches', () => {
    const product = { id: 'saree', name: 'Saree', category: 'Sarees', subcategory: 'Bridal Saree', audience: 'women', ageRange: null, price: 2000, discount: 10, size: ['One Size'], color: ['Red'], material: 'Silk', occasion: ['Wedding'], tags: [], stock: 2, rating: 4.5, image: '/images/catalogue-saree.jpg' };
    const search = jasmine.createSpy('searchProducts').and.returnValue(of({ intent: { category: 'Sarees', subcategory: null, budget: 3000, color: null, material: null, occasion: 'wedding', age: null, rating: null, discount: null, keywords: [] }, products: [product] }));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: of(convertToParamMap({ q: 'wedding saree under 3000' })) } }, { provide: ProductApiService, useValue: { getProducts: () => of([product]), searchProducts: search } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    fixture.detectChanges();
    expect(search).toHaveBeenCalledWith('wedding saree under 3000');
    expect(fixture.componentInstance.displayProducts.map((item) => item.id)).toEqual(['saree']);
    expect(fixture.nativeElement.querySelector('.product-listing__chips').textContent).toContain('3000');
  });
});
