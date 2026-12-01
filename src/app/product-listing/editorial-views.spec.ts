import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Offers and Wedding edits', () => {
  const make = (id: string, category: string, subcategory: string, price: number, discount: number, occasion: string[] = ['Everyday']): ProductCatalogItem => ({ id, name: id, category, subcategory, audience: 'women', ageRange: null, price, discount, size: ['One Size'], color: ['Cream'], material: 'Demo', occasion, tags: [], stock: 5, rating: 4.7, image: '/images/catalogue-saree.jpg' });
  const products = [make('bridal', 'Sarees', 'Bridal Saree', 2000, 20, ['Wedding']), make('jewel', 'Jewellery', 'Bridal Jewellery', 2000, 15, ['Wedding']), make('party', 'Sarees', 'Party Wear Saree', 1800, 15, ['Party']), make('designer', 'Sarees', 'Designer Saree', 1999, 12, ['Festive']), make('heel', 'Footwear', 'Heels', 999, 10, ['Party']), make('clutch', 'Bags', 'Clutches', 998, 12, ['Party']), make('makeup', 'Beauty', 'Makeup', 499, 10), make('guest', 'Women', 'Kurtis', 1500, 15, ['Wedding']), make('full-price', 'Beauty', 'Makeup', 400, 0)];

  it('shows each View All edit and applies it alongside search, filters and sorting', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Offers' }));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of(products) } }] });
    const fixture = TestBed.createComponent(ProductListingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.displayProducts.length).toBe(8);
    expect(component.displayProducts[0].id).toBe('bridal');
    expect(fixture.nativeElement.querySelectorAll('.editorial-edits a').length).toBe(6);
    for (const [index, link] of Array.from(fixture.nativeElement.querySelectorAll('.editorial-edits a') as NodeListOf<HTMLAnchorElement>).entries()) {
      const query = new URL(link.href).searchParams;
      expect(query.get('category')).toBe('Offers');
      expect(query.get('section')).toBe(component.offerEdits[index].key);
    }
    const offers: Record<string, string[]> = { 'best-deals': ['bridal', 'jewel', 'party', 'designer', 'heel', 'clutch', 'makeup', 'guest'], 'under-999': ['clutch', 'makeup'], 'under-1999': ['party', 'heel', 'clutch', 'makeup', 'guest'], 'top-rated': ['bridal', 'jewel', 'party', 'designer', 'heel', 'clutch', 'makeup', 'guest'], fashion: ['bridal', 'jewel', 'party', 'designer', 'heel', 'clutch', 'guest'], beauty: ['makeup'] };
    for (const [section, expected] of Object.entries(offers)) {
      params.next(convertToParamMap({ category: 'Offers', section }));
      expect(component.displayProducts.map((item) => item.id).sort()).toEqual(expected.sort());
    }
    params.next(convertToParamMap({ category: 'Offers', section: 'fashion', q: 'guest' }));
    expect(component.displayProducts.map((item) => item.id)).toEqual(['guest']);
    component.filters.discount = '20';
    expect(component.displayProducts.length).toBe(0);
    component.clearFilters();
    params.next(convertToParamMap({ category: 'Wedding' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.editorial-edits a').length).toBe(8);
    for (const [index, link] of Array.from(fixture.nativeElement.querySelectorAll('.editorial-edits a') as NodeListOf<HTMLAnchorElement>).entries()) {
      const query = new URL(link.href).searchParams;
      expect(query.get('category')).toBe('Wedding');
      expect(query.get('section')).toBe(component.weddingEdits[index].key);
    }
    const wedding: Record<string, string[]> = { 'bridal-sarees': ['bridal'], 'wedding-jewellery': ['jewel'], 'party-sarees': ['party'], 'designer-sarees': ['designer'], 'wedding-footwear': ['heel'], clutches: ['clutch'], 'makeup-fragrance': ['makeup', 'full-price'], 'guest-looks': ['bridal', 'party', 'designer', 'guest'] };
    for (const [section, expected] of Object.entries(wedding)) {
      params.next(convertToParamMap({ category: 'Wedding', section }));
      expect(component.displayProducts.map((item) => item.id).sort()).toEqual(expected.sort());
    }
    params.next(convertToParamMap({ category: 'Wedding', section: 'guest-looks' }));
    component.sortOption = 'price-low';
    expect(component.displayProducts.map((item) => item.price)).toEqual([1500, 1800, 1999, 2000]);
  });
});
