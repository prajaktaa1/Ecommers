import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ProductCardComponent } from './product-card.component';
import { CartService } from '../cart/cart.service';
import { WishlistService } from '../wishlist/wishlist.service';

describe('Product card navigation and buying', () => {
  const product = { id: 'real-product-id', category: 'Sarees', name: 'Saree', price: 999, rating: 4, image: '/images/catalogue-saree.jpg', imageAlt: 'Saree', stock: 2 };
  function setup(stock = 2) {
    const cart = { add: jasmine.createSpy('add'), buyNow: jasmine.createSpy('buyNow') };
    const wishlist = { has: () => true, toggle: jasmine.createSpy('toggle'), remove: jasmine.createSpy('remove') };
    TestBed.configureTestingModule({ imports: [ProductCardComponent], providers: [provideRouter([]), { provide: CartService, useValue: cart }, { provide: WishlistService, useValue: wishlist }] });
    const fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentInstance.product = { ...product, stock };
    fixture.componentInstance.productId = product.id;
    fixture.componentInstance.wishlistMode = true;
    fixture.detectChanges();
    return { fixture, cart, wishlist };
  }
  it('links the image and title to the catalogue id and buys only after cart success', () => {
    const { fixture, cart, wishlist } = setup();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.product-card__image-wrap a')?.getAttribute('href')).toBe('/products/real-product-id');
    expect(root.querySelector('h3 a')?.getAttribute('href')).toBe('/products/real-product-id');
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const buttons = Array.from(root.querySelectorAll('button'));
    buttons.find((button) => button.textContent?.trim() === 'View Product')!.click();
    expect(navigate).toHaveBeenCalledWith(['/products', product.id]);
    buttons.find((button) => button.textContent?.trim() === 'Buy Now')!.click();
    expect(cart.buyNow.calls.mostRecent().args[0].id).toBe(product.id);
    expect(navigate).not.toHaveBeenCalledWith(['/checkout']);
    cart.buyNow.calls.mostRecent().args[1]();
    expect(navigate).toHaveBeenCalledWith(['/checkout']);
    buttons.find((button) => button.textContent?.trim() === 'Remove')!.click();
    expect(wishlist.remove).toHaveBeenCalledWith(product.id);
  });
  it('disables buying for an out-of-stock product', () => {
    const { fixture, cart } = setup(0);
    const root: HTMLElement = fixture.nativeElement;
    expect(root.textContent).toContain('Out of Stock');
    const buttons = Array.from(root.querySelectorAll('button'));
    expect(buttons.find((button) => button.textContent?.trim() === 'Add to Cart')!.disabled).toBeTrue();
    expect(buttons.find((button) => button.textContent?.trim() === 'Buy Now')!.disabled).toBeTrue();
    fixture.componentInstance.buyNow(new MouseEvent('click'));
    expect(cart.add).not.toHaveBeenCalled();
    expect(cart.buyNow).not.toHaveBeenCalled();
  });
});
