import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Footwear catalogue', () => {
  it('shows category links and filters each View All while preserving search, filters and sort', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Footwear' }));
    const categories = ['Heels', 'Flats', 'Sandals', 'Sneakers', 'Ethnic Footwear', 'Slippers', 'Boots', 'Sports Shoes'];
    const products: ProductCatalogItem[] = categories.flatMap((subcategory) => [1, 2].map((n) => ({ id: `${subcategory}-${n}`, name: `${subcategory}-${n}`, category: 'Footwear', subcategory, audience: 'women', ageRange: null, price: n * 500, discount: 10, size: [n === 1 ? '36' : '40'], color: ['Black'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 5, rating: 4.3, image: '/images/catalogue-block-heels.jpg' })));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const links = Array.from(fixture.nativeElement.querySelectorAll('.footwear-edits a')) as HTMLAnchorElement[];
    expect(links.length).toBe(8);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(16);
    expect(component.footwearSections.map((group) => group.products.length)).toEqual(Array(8).fill(2));
    categories.forEach((subcategory, index) => {
      expect(new URL(links[index].href).searchParams.get('subcategory')).toBe(subcategory);
      params.next(convertToParamMap({ category: 'Footwear', subcategory }));
      expect(component.displayProducts.length).toBe(2);
      expect(component.footwearSections[0].label).toBe(subcategory);
    });
    params.next(convertToParamMap({ category: 'Footwear', subcategory: 'Sneakers' }));
    component.sortOption = 'price-high';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1000, 500]);
    component.filters.size = '36';
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Sneakers-1']);
    component.clearFilters();
    params.next(convertToParamMap({ category: 'Footwear', q: 'Sneakers-1' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Sneakers-1']);
    params.next(convertToParamMap({ category: 'Bags' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.footwear-edits')).toBeNull();
  });
});
