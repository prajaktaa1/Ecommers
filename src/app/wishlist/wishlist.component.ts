import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCardComponent } from '../product-card/product-card.component';
import { WishlistService } from './wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, ProductCardComponent],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent {
  readonly wishlistService = inject(WishlistService);

  constructor() {
    this.wishlistService.load();
  }
}
