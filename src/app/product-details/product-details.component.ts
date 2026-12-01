import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { ProductCatalogItem } from '../models/product-catalog.model';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';
import { CartService } from '../cart/cart.service';
import { ProductApiService } from '../products/product-api.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { catchError, finalize, forkJoin, of, switchMap, throwError } from 'rxjs';
import type { CompleteLookItem, OutfitResult } from '../products/product-api.service';
import { RecentlyViewedService } from '../products/recently-viewed.service';
import { ReviewsService, ReviewList } from '../products/reviews.service';
import { AuthService } from '../auth/auth.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SavedLooksService } from '../products/saved-looks.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CurrencyPipe, NgFor, NgIf, RouterLink, ProductCardComponent, ReactiveFormsModule],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly productApi = inject(ProductApiService);
  private readonly recentlyViewedService = inject(RecentlyViewedService);
  private readonly reviewsService = inject(ReviewsService);
  private readonly savedLooks = inject(SavedLooksService);
  private readonly auth = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);
  readonly cartService = inject(CartService);
  readonly wishlistService = inject(WishlistService);
  private readonly router = inject(Router);
  selectedImage = '';
  product: ProductCatalogItem | undefined;
  products: ProductCatalogItem[] = [];
  recentlyViewed: ProductCatalogItem[] = [];
  reviews: ReviewList = { count: 0, average: 0, reviews: [] };
  eligibleReviewOrders: { id: string; orderNumber: string }[] = [];
  reviewMessage = '';
  readonly reviewForm = this.formBuilder.nonNullable.group({ orderId: ['', Validators.required], rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]], text: ['', Validators.maxLength(1000)] });
  readonly lookName = this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(100)]);
  readonly outfitBudget = this.formBuilder.control<number | null>(null, [Validators.min(1)]);
  outfit: OutfitResult | null = null;
  outfitMessage = '';
  outfitLoading = false;
  isLoading = true;
  completeLook: CompleteLookItem[] = [];
  isLookLoading = false;
  isAddingLook = false;
  lookMessage = '';
  cartError = '';
  private activeProductId = '';

  constructor() {
    this.productApi.getProducts().subscribe({ next: (products) => this.products = products });
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.activeProductId = id || '';
      this.completeLook = [];
      this.recentlyViewed = [];
      this.outfit = null; this.outfitMessage = '';
      this.reviews = { count: 0, average: 0, reviews: [] }; this.eligibleReviewOrders = []; this.reviewMessage = '';
      this.lookMessage = '';
      if (!id) { this.product = undefined; this.isLoading = false; return; }
      this.isLoading = true;
      this.productApi.getProduct(id).subscribe({
        next: (product) => {
          if (this.activeProductId !== id) return;
          this.product = product; this.selectedImage = product.image; this.isLoading = false;
          this.loadReviews(id);
          this.recentlyViewedService.recordAndLoad(id).subscribe({ next: (items) => { if (this.activeProductId === id) this.recentlyViewed = items.filter(item => item.id !== id); }, error: () => {} });
          this.isLookLoading = true;
          this.productApi.getCompleteLook(id).subscribe({
            next: (result) => { if (this.activeProductId === id) { const seen = new Set([id]); this.completeLook = result.products.filter((item) => { if (item.stock <= 0 || seen.has(item.id)) return false; seen.add(item.id); return true; }); this.isLookLoading = false; } },
            error: () => { if (this.activeProductId === id) this.isLookLoading = false; }
          });
        },
        error: () => { if (this.activeProductId === id) { this.product = undefined; this.isLoading = false; } }
      });
    });
  }

  private loadReviews(id: string): void {
    this.reviewsService.list(id).subscribe({ next: result => { if (this.activeProductId === id) this.reviews = result; }, error: () => {} });
    if (this.auth.isAuthenticated()) this.reviewsService.eligible(id).subscribe({ next: orders => { if (this.activeProductId === id) { this.eligibleReviewOrders = orders; this.reviewForm.controls.orderId.setValue(orders[0]?.id || ''); } }, error: () => {} });
  }
  submitReview(): void {
    if (this.reviewForm.invalid || !this.product) return;
    const id = this.product.id;
    this.reviewsService.create(id, this.reviewForm.getRawValue()).subscribe({ next: () => { if (this.activeProductId === id) { this.reviewMessage = 'Review submitted.'; this.reviewForm.controls.text.setValue(''); this.loadReviews(id); } }, error: error => this.reviewMessage = error.error?.message || 'Unable to submit review.' });
  }
  saveLook(): void {
    if (!this.product || this.lookName.invalid || !this.lookName.value.trim()) return;
    if (!this.auth.isAuthenticated()) { void this.router.navigate(['/login']); return; }
    this.savedLooks.create(this.lookName.value.trim(), [this.product.id, ...this.completeLook.map(item => item.id)]).subscribe({ next: () => this.lookMessage = 'Look saved to your profile.', error: () => this.lookMessage = 'Unable to save look.' });
  }
  get outfitItems() {
    if (!this.outfit) return [];
    return [this.outfit.base, ...this.outfit.slots.map(slot => slot.options.find(item => item.id === slot.selectedId)).filter((item): item is NonNullable<typeof item> => !!item)];
  }
  get outfitTotal(): number { return this.outfitItems.reduce((sum, item) => sum + item.price, 0); }
  buildOutfit(): void {
    if (!this.product || this.outfitBudget.invalid) return;
    const id = this.product.id; this.outfitLoading = true; this.outfitMessage = '';
    this.productApi.buildOutfit(id, this.outfitBudget.value || undefined).pipe(finalize(() => this.outfitLoading = false)).subscribe({ next: result => { if (this.activeProductId === id) this.outfit = result; }, error: error => this.outfitMessage = error.error?.message || 'Unable to build an outfit.' });
  }
  swapOutfit(index: number, event: Event): void {
    if (!this.outfit) return;
    const slot = this.outfit.slots[index]; const next = (event.target as HTMLSelectElement).value;
    const candidate = slot.options.find(item => item.id === next); const previous = slot.options.find(item => item.id === slot.selectedId);
    if (!candidate || (this.outfit.budget !== null && this.outfitTotal - (previous?.price || 0) + candidate.price > this.outfit.budget)) {
      (event.target as HTMLSelectElement).value = slot.selectedId; this.outfitMessage = 'This swap exceeds your budget.'; return;
    }
    slot.selectedId = next; this.outfitMessage = '';
  }
  saveOutfit(): void {
    if (!this.outfit || this.lookName.invalid || !this.lookName.value.trim()) return;
    if (!this.auth.isAuthenticated()) { void this.router.navigate(['/login']); return; }
    this.savedLooks.create(this.lookName.value.trim(), this.outfitItems.map(item => item.id), 'Built from compatible catalogue products.').subscribe({ next: () => this.outfitMessage = 'Look saved to your profile.', error: () => this.outfitMessage = 'Unable to save look.' });
  }
  addOutfit(): void {
    if (!this.outfit || this.isAddingLook) return;
    this.isAddingLook = true;
    const budget = this.outfit.budget;
    forkJoin(this.outfitItems.map(item => this.productApi.getProduct(item.id).pipe(catchError(() => of(null))))).pipe(switchMap(items => {
      const available = items.filter((item): item is ProductCatalogItem => !!item && item.stock > 0);
      if (budget !== null && available.reduce((total, item) => total + item.price, 0) > budget) return throwError(() => new Error('Current prices exceed your budget. Build the look again.'));
      return this.cartService.addMissing(available.map(item => this.toProductCard(item)));
    }), finalize(() => this.isAddingLook = false)).subscribe({ next: count => this.outfitMessage = `${count} available item(s) added. Unavailable items were skipped.`, error: error => this.outfitMessage = error.message || 'Some items could not be added; please check your cart.' });
  }

  get originalPrice(): number {
    if (!this.product) return 0;
    return Math.round(this.product.price / (1 - this.product.discount / 100));
  }

  get description(): string {
    if (!this.product) return '';
    return this.product.description || `${this.product.name} is crafted in ${this.product.material.toLowerCase()} for ${this.product.occasion.join(', ').toLowerCase()} moments.`;
  }

  get relatedProducts() {
    if (!this.product) return [];
    const lookIds = new Set(this.completeLook.map((item) => item.id));
    return this.products
      .filter((item) => item.id !== this.product?.id && !lookIds.has(item.id))
      .sort((left, right) => Number(right.category === this.product?.category) - Number(left.category === this.product?.category))
      .slice(0, 3);
  }

  toProductCard(product: ProductCatalogItem): ProductCardItem {
    return { id: product.id, category: product.subcategory, name: product.name, price: product.price, originalPrice: Math.round(product.price / (1 - product.discount / 100)), discount: product.discount, rating: product.rating, image: product.image, imageAlt: product.name, stock: product.stock };
  }

  addToCart(): void {
    if (!this.product || this.product.stock <= 0) return;
    this.cartError = '';
    this.cartService.add(this.toProductCard(this.product), undefined, (message) => this.cartError = message);
  }

  buyNow(): void {
    if (this.product && this.product.stock > 0) { this.cartError = ''; this.cartService.buyNow(this.toProductCard(this.product), () => void this.router.navigate(['/checkout']), (message) => this.cartError = message); }
  }

  addCompleteLook(): void {
    if (!this.product || this.isAddingLook) return;
    const ids = [...new Set([this.product.id, ...this.completeLook.map((item) => item.id)])];
    const startedFor = this.product.id;
    this.isAddingLook = true;
    this.lookMessage = '';
    forkJoin(ids.map((id) => this.productApi.getProduct(id).pipe(catchError(() => of(null))))).pipe(
      switchMap((items) => this.cartService.addMissing(items.filter((item): item is ProductCatalogItem => !!item && item.stock > 0).map((item) => this.toProductCard(item)))),
      finalize(() => { this.isAddingLook = false; })
    ).subscribe({
      next: (count) => { if (this.activeProductId === startedFor) this.lookMessage = count ? `${count} item${count === 1 ? '' : 's'} added to your cart.` : 'Available items are already in your cart or out of stock.'; },
      error: () => { if (this.activeProductId === startedFor) this.lookMessage = 'Some items could not be added. Please check your cart and try again.'; }
    });
  }
}
