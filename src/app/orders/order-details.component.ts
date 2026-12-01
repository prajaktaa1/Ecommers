import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService, ShopOrder } from './order.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, NgFor, NgIf, RouterLink],
  templateUrl: './order-details.component.html',
  styleUrl: './orders.component.css'
})
export class OrderDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  readonly orderService = inject(OrderService);
  order: ShopOrder | undefined;
  isLoading = true;
  readonly trackingSteps = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

  trackingTime(status: string): string | undefined {
    return this.order?.statusHistory?.find(entry => entry.status === status)?.at || (status === 'Confirmed' ? this.order?.placedAt : undefined);
  }

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) { this.order = undefined; this.isLoading = false; return; }
      this.isLoading = true;
      this.orderService.getOrder(id).subscribe({
        next: (order) => { this.order = order; this.isLoading = false; },
        error: () => { this.order = undefined; this.isLoading = false; }
      });
    });
  }
}
