import { Component, inject, Input } from '@angular/core';
import { CurrencyPipe, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import type { WishlistItem } from '../models/wishlist-item.model';
import { WishlistService } from '../wishlist/wishlist.service';
import { CartService } from '../cart/cart.service';

export type ProductCardItem = WishlistItem;

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, NgIf, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  private readonly router = inject(Router);
  readonly wishlistService = inject(WishlistService);
  readonly cartService = inject(CartService);

  readonly fallbackImage = '/images/jewellery.jpg';

  @Input({ required: true }) product!: ProductCardItem;
  @Input() productId: string | null = null;
  @Input() recommendationReason = '';
  @Input() wishlistMode = false;
  cartError = '';

  get outOfStock(): boolean { return this.product.stock !== undefined && this.product.stock <= 0; }

  openDetails(event?: Event): void {
    event?.stopPropagation();

    if (this.productId) {
      void this.router.navigate(['/products', this.productId]);
    }
  }

  toggleWishlist(event: Event): void {
    event.stopPropagation();
    this.wishlistService.toggle(this.product);
  }

  addToCart(event: Event): void {
    event.stopPropagation();
    if (!this.outOfStock) { this.cartError = ''; this.cartService.add(this.product, undefined, (message) => this.cartError = message); }
  }

  buyNow(event: Event): void {
    event.stopPropagation();
    if (!this.outOfStock) { this.cartError = ''; this.cartService.buyNow(this.product, () => void this.router.navigate(['/checkout']), (message) => this.cartError = message); }
  }

  removeFromWishlist(event: Event): void { event.stopPropagation(); this.wishlistService.remove(this.product.id); }

  onCardKeydown(event: Event): void { if (event.target === event.currentTarget) this.openDetails(event); }

  handleImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (image.src.endsWith(this.fallbackImage)) {
      return;
    }

    image.src = this.fallbackImage;
    image.alt = `${this.product.name} placeholder image`;
  }
}
