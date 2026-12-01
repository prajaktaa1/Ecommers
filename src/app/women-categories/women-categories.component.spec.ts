import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WomenCategoriesComponent } from './women-categories.component';

describe('WomenCategoriesComponent', () => {
  it('renders category links with local images or a placeholder', async () => {
    await TestBed.configureTestingModule({ imports: [WomenCategoriesComponent], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(WomenCategoriesComponent);
    fixture.detectChanges();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.category-card'));
    expect(links.length).toBe(8);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/products?category=Sarees', '/products?category=Kurtis', '/products?category=Western%20Wear',
      '/products?category=Jewellery', '/products?category=Beauty', '/products?category=Bags', '/products?category=Footwear', '/products?category=Wedding'
    ]);
    expect(links.every((link) => !!link.querySelector('img, .image-placeholder'))).toBeTrue();
  });
});
