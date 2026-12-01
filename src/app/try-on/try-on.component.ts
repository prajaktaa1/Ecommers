import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { CartService } from '../cart/cart.service';
import type { ProductCatalogItem } from '../models/product-catalog.model';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';
import { CompleteLookItem, ProductApiService } from '../products/product-api.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { API_BASE_URL } from '../api-config';

@Component({ selector: 'app-try-on', standalone: true, imports: [NgIf, NgFor, FormsModule, RouterLink, CurrencyPipe, ProductCardComponent], templateUrl: './try-on.component.html', styleUrl: './try-on.component.css' })
export class TryOnComponent implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ProductApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  products: ProductCatalogItem[] = [];
  selectedId = '';
  photo = '';
  preview = '';
  consent = false;
  loading = false;
  error = '';
  suggestions: CompleteLookItem[] = [];
  readonly categories = ['Sarees', 'Western Dresses', 'Lipstick', 'Jewellery'];
  category = 'Sarees';
  cameraOpen = false;
  cameraLoading = false;
  cameraPhoto = '';
  private cameraStream?: MediaStream;
  private cameraVersion = 0;
  private videoElement?: HTMLVideoElement;
  @ViewChild('cameraVideo') set cameraVideo(element: ElementRef<HTMLVideoElement> | undefined) {
    this.videoElement = element?.nativeElement;
    if (this.videoElement && this.cameraStream) this.videoElement.srcObject = this.cameraStream;
  }
  private pending?: Subscription;
  private suggestionRequest?: Subscription;
  private reader?: FileReader;
  private photoVersion = 0;

  constructor() {
    this.api.getProducts().subscribe({ next: (products) => this.products = products.filter((p) => p.stock > 0 && (p.category === 'Sarees' || p.category === 'Jewellery' || (p.category === 'Women' && /dress|western|saree/i.test(`${p.name} ${p.subcategory}`)) || (p.category === 'Beauty' && /lipstick/i.test(`${p.name} ${p.subcategory}`)))), error: () => this.error = 'Could not load the catalogue. Please refresh and try again.' });
  }
  get selected(): ProductCatalogItem | undefined { return this.products.find((p) => p.id === this.selectedId); }
  get categoryProducts(): ProductCatalogItem[] {
    return this.products.filter((p) => {
      const text = `${p.name} ${p.subcategory}`;
      if (this.category === 'Sarees') return p.category === 'Sarees' || /saree/i.test(text);
      if (this.category === 'Western Dresses') return p.category === 'Women' && /dress|western/i.test(text) && !/saree/i.test(text);
      if (this.category === 'Lipstick') return p.category === 'Beauty' && /lipstick/i.test(text);
      return p.category === 'Jewellery';
    });
  }
  selectProduct(product: ProductCatalogItem): void { this.selectedId = product.id; this.changeProduct(); }
  async openCamera(): Promise<void> {
    this.closeCamera(); this.error = ''; this.cameraOpen = true;
    if (!navigator.mediaDevices?.getUserMedia) { this.cameraOpen = false; this.error = 'Camera is not supported in this browser or secure context.'; return; }
    const version = this.cameraVersion;
    this.cameraLoading = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (version !== this.cameraVersion) { stream.getTracks().forEach((track) => track.stop()); return; }
      this.cameraStream = stream;
      if (this.videoElement) this.videoElement.srcObject = stream;
    } catch (error) {
      if (version !== this.cameraVersion) return;
      const name = (error as DOMException)?.name;
      this.cameraOpen = false;
      this.error = name === 'NotAllowedError' || name === 'SecurityError' ? 'Camera permission was denied. Allow access in your browser settings.' : name === 'NotFoundError' ? 'No camera was found on this device.' : name === 'NotReadableError' ? 'Your camera is busy. Close other apps using it and try again.' : 'Unable to open your camera. Please try again.';
    } finally { if (version === this.cameraVersion) this.cameraLoading = false; }
  }
  capturePhoto(): void {
    const video = this.videoElement;
    if (!video?.videoWidth || !video.videoHeight || !this.cameraStream) { this.error = 'Camera is not ready yet. Please try again.'; return; }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) { this.error = 'Could not capture your photo. Please try again.'; return; }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    this.cameraPhoto = canvas.toDataURL('image/jpeg', 0.85);
    this.stopCamera();
  }
  useCameraPhoto(): void {
    if (!this.cameraPhoto) return;
    const captured = this.cameraPhoto; this.closeCamera(); this.removePhoto(); this.photo = captured; this.error = '';
  }
  closeCamera(): void { this.cameraVersion++; this.stopCamera(); this.cameraOpen = false; this.cameraLoading = false; this.cameraPhoto = ''; }
  private stopCamera(): void { this.cameraStream?.getTracks().forEach((track) => track.stop()); this.cameraStream = undefined; if (this.videoElement) this.videoElement.srcObject = null; }
  changeProduct(): void {
    this.cancelGeneration(); this.preview = ''; this.error = ''; this.suggestions = [];
    this.suggestionRequest?.unsubscribe();
    if (this.selectedId) this.suggestionRequest = this.api.getCompleteLook(this.selectedId).subscribe({ next: (result) => this.suggestions = result.products.filter((p) => p.stock > 0 && p.id !== this.selectedId), error: () => this.suggestions = [] });
  }
  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 4 * 1024 * 1024 || !file.size) { this.error = 'Choose a JPG, PNG or WebP photo under 4 MB.'; input.value = ''; return; }
    this.closeCamera(); this.removePhoto(); this.error = '';
    const version = this.photoVersion;
    this.reader = new FileReader();
    this.reader.onload = () => { if (version === this.photoVersion && typeof this.reader?.result === 'string') this.photo = this.reader.result; };
    this.reader.onerror = () => { if (version === this.photoVersion) this.error = 'Could not read this photo. Please try another.'; };
    this.reader.readAsDataURL(file);
    input.value = '';
  }
  removePhoto(): void { this.photoVersion++; this.reader?.abort(); this.reader = undefined; this.cancelGeneration(); this.photo = ''; this.preview = ''; this.consent = false; }
  generate(): void {
    if (!this.photo || !this.selected || !this.consent || this.loading) return;
    if (!this.auth.isAuthenticated()) { void this.router.navigate(['/login']); return; }
    this.loading = true; this.error = ''; this.preview = '';
    this.pending = this.http.post<{ productId: string; image: string }>(`${API_BASE_URL}/api/try-on`, { photo: this.photo, productId: this.selected.id, consent: true }).subscribe({
      next: (result) => { if (result.productId === this.selectedId && /^data:image\/(png|jpeg|webp);base64,/.test(result.image)) this.preview = result.image; else this.error = 'Could not display this preview. Please retry.'; this.loading = false; },
      error: (error: HttpErrorResponse) => { this.error = [402, 403, 429, 503].includes(error.status) ? 'AI preview generation is temporarily unavailable on this environment.' : error.error?.message || 'Unable to generate your preview. Please retry.'; this.loading = false; }
    });
  }
  card(p: ProductCatalogItem): ProductCardItem { return { id: p.id, name: p.name, category: p.subcategory, price: p.price, discount: p.discount, rating: p.rating, image: p.image, imageAlt: p.name }; }
  buyNow(): void { if (this.selected) this.cart.add(this.card(this.selected), () => void this.router.navigate(['/checkout'])); }
  private cancelGeneration(): void { this.pending?.unsubscribe(); this.pending = undefined; this.loading = false; }
  ngOnDestroy(): void { this.closeCamera(); this.removePhoto(); this.suggestionRequest?.unsubscribe(); }
}
