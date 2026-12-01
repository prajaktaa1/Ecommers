import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Baby and kids catalogue', () => {
  it('shows ten category links and preserves subcategory, search, age filter and sort', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Baby & Kids' }));
    const categories = ['Baby Clothing', 'Girls Dresses', 'Boys Clothing', 'Baby Footwear', 'Kids Footwear', 'Baby Care', 'Feeding Essentials', 'Toys', 'School Essentials', 'Mother & Baby'];
    const products: ProductCatalogItem[] = categories.flatMap((subcategory) => [1, 2].map((n) => ({ id: `${subcategory}-${n}`, name: `${subcategory}-${n}`, category: 'Baby & Kids', subcategory, audience: 'baby-toddler', ageRange: n === 1 ? '0-1' : '1-2', price: n * 500, discount: 10, size: ['One Size'], color: ['Cream'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 5, rating: 4.3, image: '/images/catalogue-baby-romper.jpg' })));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const links = Array.from(fixture.nativeElement.querySelectorAll('.baby-kids-edits a')) as HTMLAnchorElement[];
    expect(links.length).toBe(10);
    expect(fixture.nativeElement.querySelectorAll('.saree-product-section app-product-card').length).toBe(20);
    expect(component.babyKidsSections.map((group) => group.products.length)).toEqual(Array(10).fill(2));
    categories.forEach((subcategory, index) => {
      const query = new URL(links[index].href).searchParams;
      expect(query.get('category')).toBe('Baby & Kids');
      expect(query.get('subcategory')).toBe(subcategory);
      params.next(convertToParamMap({ category: 'Baby & Kids', subcategory }));
      expect(component.displayProducts.length).toBe(2);
      expect(component.babyKidsSections[0].label).toBe(subcategory);
    });
    params.next(convertToParamMap({ category: 'Baby & Kids', subcategory: 'Toys' }));
    component.sortOption = 'price-high';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1000, 500]);
    component.filters.ageRange = '0-1';
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Toys-1']);
    component.clearFilters();
    params.next(convertToParamMap({ category: 'Baby & Kids', q: 'Toys-1' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['Toys-1']);
    params.next(convertToParamMap({ category: 'Footwear' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.baby-kids-edits')).toBeNull();
  });
});
