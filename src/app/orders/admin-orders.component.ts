import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService, ShopOrder } from './order.service';

@Component({ selector: 'app-admin-orders', standalone: true, imports: [NgFor, NgIf, RouterLink], template: `
  <section class="orders-page"><div class="orders-page__inner"><a routerLink="/admin/products">Product catalogue</a><h1>Manage order tracking</h1>
    <p role="alert" *ngIf="error">{{ error }}</p><p role="status" *ngIf="message">{{ message }}</p>
    <article class="order-card" *ngFor="let order of orders"><p>{{ order.orderNumber }} — {{ order.status }}</p>
      <label>Next status <select #status><option *ngFor="let next of options(order.status)" [value]="next">{{ next }}</option></select></label>
      <button type="button" *ngIf="options(order.status).length" (click)="update(order, status.value)">Update status</button>
    </article></div></section>`, styleUrl: './orders.component.css' })
export class AdminOrdersComponent {
  private readonly service = inject(OrderService);
  orders: ShopOrder[] = []; error = ''; message = '';
  constructor() { this.service.adminOrders().subscribe({ next: orders => this.orders = orders, error: () => this.error = 'Unable to load orders.' }); }
  options(status: string): string[] { return ({ Confirmed: ['Packed', 'Cancelled'], Packed: ['Shipped', 'Cancelled'], Shipped: ['Out for Delivery', 'Cancelled'], 'Out for Delivery': ['Delivered', 'Cancelled'] } as Record<string, string[]>)[status] || []; }
  update(order: ShopOrder, status: string): void { this.error = ''; this.service.updateStatus(order.id, status).subscribe({ next: updated => { this.orders = this.orders.map(item => item.id === updated.id ? updated : item); this.message = 'Order status updated.'; }, error: e => this.error = e.error?.message || 'Unable to update order.' }); }
}
