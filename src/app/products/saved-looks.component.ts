import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../cart/cart.service';
import { ProductCatalogItem } from '../models/product-catalog.model';
import { ProductCardComponent } from '../product-card/product-card.component';
import { SavedLook, SavedLooksService } from './saved-looks.service';

@Component({ selector: 'app-saved-looks', standalone: true, imports: [CurrencyPipe, DatePipe, NgFor, NgIf, RouterLink, ProductCardComponent], template: `
<section class="product-details"><div class="product-details__inner"><a routerLink="/profile">Back to profile</a><h1>Saved Looks</h1>
<p *ngIf="message" role="status">{{ message }}</p><p *ngIf="!looks.length">No saved looks yet.</p>
<section class="product-details__related" *ngFor="let look of looks"><h2>{{ look.name }}</h2><p>{{ look.createdAt | date:'mediumDate' }} · Current total {{ look.total | currency:'INR' }}</p><p>{{ look.explanation }}</p>
<div class="product-details__related-grid"><ng-container *ngFor="let item of look.products"><p *ngIf="!available(item)">Product {{ item.id }} is unavailable.</p><app-product-card *ngIf="available(item) as product" [product]="card(product)" [productId]="product.id"></app-product-card></ng-container></div>
<button type="button" (click)="add(look)" [disabled]="adding">Add Entire Look to Cart</button> <button type="button" (click)="remove(look)">Delete look</button></section></div></section>` })
export class SavedLooksComponent {
  private readonly service = inject(SavedLooksService); private readonly cart = inject(CartService);
  looks: SavedLook[] = []; message = ''; adding = false;
  constructor() { this.load(); }
  load(): void { this.service.list().subscribe({ next: looks => this.looks = looks, error: () => this.message = 'Unable to load saved looks.' }); }
  available(item: SavedLook['products'][number]): ProductCatalogItem | null { return 'unavailable' in item ? null : item; }
  card(p: ProductCatalogItem) { return { id: p.id, category: p.subcategory, name: p.name, price: p.price, rating: p.rating, image: p.image, imageAlt: p.name, stock: p.stock }; }
  add(look: SavedLook): void {
    const products = look.products.map(p => this.available(p)).filter((p): p is ProductCatalogItem => !!p && p.stock > 0);
    this.adding = true;
    this.cart.addMissing(products.map(p => this.card(p))).subscribe({ next: count => { this.adding = false; this.message = `${count} item(s) added. Unavailable or out-of-stock items were skipped.`; }, error: () => { this.adding = false; this.message = 'Some items could not be added; please check your cart.'; } });
  }
  remove(look: SavedLook): void { this.service.delete(look.id).subscribe({ next: () => this.looks = this.looks.filter(item => item.id !== look.id), error: () => this.message = 'Unable to delete look.' }); }
}
