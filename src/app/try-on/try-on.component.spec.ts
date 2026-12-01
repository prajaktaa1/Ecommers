import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TryOnComponent } from './try-on.component';
import { ProductApiService } from '../products/product-api.service';
import { AuthService } from '../auth/auth.service';
import { CartService } from '../cart/cart.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { API_BASE_URL } from '../api-config';

describe('Virtual try-on', () => {
  it('loads an uploaded photo into page memory', async () => {
    TestBed.configureTestingModule({ imports: [TryOnComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ProductApiService, useValue: { getProducts: () => of([]) } }, { provide: AuthService, useValue: {} }, { provide: CartService, useValue: {} }, { provide: WishlistService, useValue: {} }] });
    const fixture = TestBed.createComponent(TryOnComponent);
    const component = fixture.componentInstance;
    const imageData = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
    const bytes = Uint8Array.from(atob(imageData), (character) => character.charCodeAt(0));
    const file = new File([bytes], 'photo.png', { type: 'image/png' });
    const input = { files: [file], value: 'photo.png' } as unknown as HTMLInputElement;
    const readAsDataURL = FileReader.prototype.readAsDataURL;
    let readFinished!: Promise<void>;
    const readSpy = spyOn(FileReader.prototype, 'readAsDataURL').and.callFake(function (this: FileReader, blob: Blob) {
      readFinished = new Promise<void>((resolve, reject) => {
        this.addEventListener('load', () => resolve(), { once: true });
        this.addEventListener('error', () => reject(this.error), { once: true });
      });
      readAsDataURL.call(this, blob);
    });
    component.upload({ target: input } as unknown as Event);
    expect(readSpy).toHaveBeenCalledOnceWith(file);
    await readFinished;
    expect(component.photo).toBe(`data:image/png;base64,${imageData}`);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('.photo img') as HTMLImageElement).getAttribute('src')).toBe(component.photo);
    component.ngOnDestroy();
  });
  it('starts the camera only on request and stops tracks on close, capture and destroy', async () => {
    TestBed.configureTestingModule({ imports: [TryOnComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ProductApiService, useValue: { getProducts: () => of([]) } }, { provide: AuthService, useValue: {} }, { provide: CartService, useValue: {} }, { provide: WishlistService, useValue: {} }] });
    const component = TestBed.createComponent(TryOnComponent).componentInstance;
    const stop = jasmine.createSpy('stop');
    const stream = new MediaStream();
    spyOn(stream, 'getTracks').and.returnValue([{ stop } as unknown as MediaStreamTrack]);
    const getCamera = spyOn(navigator.mediaDevices, 'getUserMedia').and.resolveTo(stream);
    expect(getCamera).not.toHaveBeenCalled();
    await component.openCamera();
    expect(getCamera).toHaveBeenCalledWith({ video: { facingMode: 'user' }, audio: false });
    component.closeCamera(); expect(stop).toHaveBeenCalledTimes(1);
    await component.openCamera();
    const video = document.createElement('video');
    spyOnProperty(video, 'videoWidth', 'get').and.returnValue(640);
    spyOnProperty(video, 'videoHeight', 'get').and.returnValue(480);
    component.cameraVideo = { nativeElement: video };
    spyOn(HTMLCanvasElement.prototype, 'getContext').and.returnValue({ drawImage: () => {} } as unknown as CanvasRenderingContext2D);
    spyOn(HTMLCanvasElement.prototype, 'toDataURL').and.returnValue('data:image/jpeg;base64,test');
    component.capturePhoto(); expect(stop).toHaveBeenCalledTimes(2); expect(component.cameraPhoto).toContain('data:image/jpeg');
    component.useCameraPhoto(); expect(component.photo).toContain('data:image/jpeg');
    await component.openCamera(); component.ngOnDestroy(); expect(stop).toHaveBeenCalledTimes(3); expect(component.photo).toBe('');
  });

  it('reports denied camera permission', async () => {
    TestBed.configureTestingModule({ imports: [TryOnComponent], providers: [provideHttpClient(), provideRouter([]), { provide: ProductApiService, useValue: { getProducts: () => of([]) } }, { provide: AuthService, useValue: {} }, { provide: CartService, useValue: {} }, { provide: WishlistService, useValue: {} }] });
    spyOn(navigator.mediaDevices, 'getUserMedia').and.rejectWith(new DOMException('Denied', 'NotAllowedError'));
    const component = TestBed.createComponent(TryOnComponent).componentInstance;
    await component.openCamera(); expect(component.error).toContain('permission was denied'); expect(component.cameraOpen).toBeFalse();
  });
  it('retains selection and photo after failure, retries, and uses the real SKU for cart', () => {
    const product = { id: 'real-sku', name: 'Demo Saree', category: 'Sarees', subcategory: 'Silk Saree', audience: 'women', ageRange: null, price: 999, discount: 10, size: ['Free Size'], color: ['Red'], material: 'Silk', occasion: ['Party'], tags: [], stock: 3, rating: 4.2, image: '/images/saree.jpg' };
    const cart = { add: jasmine.createSpy('add') };
    const wishlist = { has: () => false, toggle: jasmine.createSpy('toggle') };
    const match = { ...product, id: 'matching-sku', reason: 'Matches your look' };
    TestBed.configureTestingModule({ imports: [TryOnComponent], providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), { provide: ProductApiService, useValue: { getProducts: () => of([product]), getCompleteLook: () => of({ products: [match] }) } }, { provide: AuthService, useValue: { isAuthenticated: () => true } }, { provide: CartService, useValue: cart }, { provide: WishlistService, useValue: wishlist }] });
    const fixture = TestBed.createComponent(TryOnComponent);
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    component.selectProduct(product as any); component.photo = 'data:image/png;base64,abcd'; component.consent = true;
    component.generate();
    const first = http.expectOne(`${API_BASE_URL}/api/try-on`);
    expect(first.request.body.productId).toBe('real-sku');
    first.flush({ message: 'Technical quota error' }, { status: 429, statusText: 'Unavailable' });
    expect(component.photo).toBeTruthy(); expect(component.selectedId).toBe('real-sku'); expect(component.error).toBe('AI preview generation is temporarily unavailable on this environment.');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Complete Your Look');
    expect(fixture.nativeElement.textContent).toContain('Live AI preview requires image-generation access.');
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('.preview button')) as HTMLButtonElement[];
    buttons.find((button) => button.textContent?.includes('Wishlist'))?.click();
    buttons.find((button) => button.textContent?.includes('Add to Cart'))?.click();
    expect(wishlist.toggle.calls.mostRecent().args[0].id).toBe('real-sku');
    expect(cart.add.calls.mostRecent().args[0].id).toBe('real-sku');
    component.generate(); http.expectOne(`${API_BASE_URL}/api/try-on`).flush({ productId: 'real-sku', image: 'data:image/png;base64,abcd' });
    expect(component.preview).toBeTruthy(); component.buyNow(); expect(cart.add.calls.mostRecent().args[0].id).toBe('real-sku');
    component.removePhoto(); expect(component.photo).toBe(''); expect(component.preview).toBe('');
    http.verify();
  });
});
