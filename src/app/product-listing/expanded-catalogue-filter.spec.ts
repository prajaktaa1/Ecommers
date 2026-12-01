import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductListingComponent } from './product-listing.component';
import { ProductApiService } from '../products/product-api.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';

describe('Expanded catalogue View All', () => {
  it('filters every new category and keeps parent collections inclusive', () => {
    const params = new BehaviorSubject(convertToParamMap({ category: 'Beauty' }));
    TestBed.configureTestingModule({ imports: [ProductListingComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ActivatedRoute, useValue: { queryParamMap: params } }, { provide: ProductApiService, useValue: { getProducts: () => of([]) } }] });
    const component = TestBed.createComponent(ProductListingComponent).componentInstance;
    const groups = [
      { category: 'Beauty', parent: 'Makeup', edits: component.makeupEdits },
      { category: 'Beauty', parent: 'Beauty Electronics', edits: component.electronicsEdits },
      { category: 'Baby & Kids', parent: 'Girls Dresses', edits: component.girlsEdits }
    ];
    component.products = groups.flatMap((group) => group.edits.map((edit) => ({ id: edit.label, name: edit.label, category: group.category, subcategory: edit.label, audience: group.category === 'Beauty' ? 'beauty' : 'girls', ageRange: group.category === 'Beauty' ? null : '3-4', price: 500, discount: 10, size: ['One Size'], color: ['Pink'], material: 'Demo', occasion: ['Everyday'], tags: [], stock: 3, rating: 4.2, image: edit.image } as ProductCatalogItem)));
    for (const group of groups) {
      params.next(convertToParamMap({ category: group.category, subcategory: group.parent }));
      expect(component.displayProducts.length).toBe(group.edits.length);
      for (const edit of group.edits) {
        params.next(convertToParamMap({ category: group.category, subcategory: edit.subcategory }));
        expect(component.displayProducts.map((product) => product.id)).toEqual([edit.label]);
      }
    }
  });
});
