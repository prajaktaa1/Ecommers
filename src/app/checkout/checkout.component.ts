import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, ElementRef, OnDestroy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CartService } from '../cart/cart.service';
import { OrderService, PaymentMethod } from '../orders/order.service';
import { ProfileService, SavedAddress } from '../profile/profile.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  readonly cartService = inject(CartService);
  readonly orderService = inject(OrderService);
  readonly profileService = inject(ProfileService);
  paymentMethod: PaymentMethod = 'cod';
  orderPlaced = false;
  isSubmitting = false;
  paymentError = '';
  shippingError = false;
  couponInput = this.formBuilder.nonNullable.control('');
  coupon: { code: string; subtotal: number; discount: number; total: number } | null = null;
  couponMessage = '';
  applyingCoupon = false;
  private retryCleanupOrderId = '';
  private simulationTimer?: ReturnType<typeof setTimeout>;
  readonly paymentForm = this.formBuilder.nonNullable.group({ cardholder: '', cardNumber: '', expiry: '', cvv: '', upi: '', bank: '' });

  readonly checkoutForm = this.formBuilder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    address: ['', [Validators.required, Validators.pattern(/\S/)]],
    city: ['', [Validators.required, Validators.pattern(/\S/)]],
    state: ['', [Validators.required, Validators.pattern(/\S/)]],
    pincode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]]
  });

  constructor() {
    this.profileService.load().subscribe({ next: (profile) => {
      this.checkoutForm.patchValue({ email: profile.email });
      const defaultAddress = profile.addresses.find((address) => address.isDefault) || profile.addresses[0];
      if (defaultAddress) this.selectSavedAddress(defaultAddress);
    }});
  }

  selectSavedAddress(address: SavedAddress): void {
    this.checkoutForm.patchValue({
      fullName: address.fullName, phone: address.phone, address: address.address,
      city: address.city, state: address.state, pincode: address.pincode
    });
  }

  applyCoupon(): void {
    this.applyingCoupon = true;
    this.coupon = null;
    this.couponMessage = '';
    this.orderService.validateCoupon(this.couponInput.value).pipe(finalize(() => this.applyingCoupon = false)).subscribe({
      next: (coupon) => { this.coupon = coupon; this.couponMessage = `${coupon.code} applied.`; },
      error: (error) => this.couponMessage = error.error?.message || 'Unable to validate promo code.'
    });
  }

  placeOrder(): void {
    if (this.isSubmitting) return;
    if (this.retryCleanupOrderId) { this.isSubmitting = true; this.paymentError = ''; this.processPayment(this.retryCleanupOrderId); return; }
    if (!this.cartService.items().length) return;
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.shippingError = true;
      this.element.nativeElement.querySelector<HTMLElement>('.checkout-form__grid [formControlName].ng-invalid')?.focus();
      return;
    }
    this.shippingError = false;

    if (this.coupon && this.coupon.subtotal !== this.cartService.subtotal()) {
      this.coupon = null;
      this.couponMessage = 'Your cart changed. Please apply the promo code again.';
      this.paymentError = this.couponMessage;
      return;
    }

    const payment = this.paymentForm.getRawValue();
    const digits = payment.cardNumber.replace(/\s/g, '');
    this.paymentError = '';
    if (this.paymentMethod === 'card') {
      if (!payment.cardholder.trim() || !['4111111111111111', '4000000000000002'].includes(digits) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(payment.expiry) || !/^\d{3,4}$/.test(payment.cvv)) {
        this.paymentError = 'Enter the demo card details shown below. Real cards are not accepted.'; return;
      }
      const [month, year] = payment.expiry.split('/').map(Number);
      const expiryEnd = new Date(2000 + year, month, 1);
      if (expiryEnd <= new Date()) { this.paymentError = 'Enter an unexpired demo card date.'; return; }
    }
    if (this.paymentMethod === 'upi' && !/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(payment.upi.trim())) { this.paymentError = 'Enter a valid demo UPI ID.'; return; }
    if (this.paymentMethod === 'netbanking' && !payment.bank) { this.paymentError = 'Select a demo bank.'; return; }
    this.isSubmitting = true;
    const method = this.paymentMethod;
    this.paymentForm.patchValue({ cardNumber: '', cvv: '' });
    this.submitOrder(method, method === 'card' ? digits.slice(-4) : undefined);
  }

  private submitOrder(method: PaymentMethod, last4?: string): void {
    const couponCode = this.coupon?.code;
    this.orderService.create(this.checkoutForm.getRawValue(), method, last4, ...(couponCode ? [couponCode] : [])).subscribe({
      next: (order) => {
        if (method === 'cod') { this.finishOrder(order); return; }
        this.simulationTimer = setTimeout(() => this.processPayment(order.id), 700);
      },
      error: (error) => { this.paymentError = error.error?.message || 'Unable to place your order. Your cart has not been cleared. Please retry.'; this.isSubmitting = false; }
    });
  }
  private processPayment(id: string): void {
    this.orderService.processDemoPayment(id).subscribe({
      next: (result) => {
        this.retryCleanupOrderId = '';
        if (result.paymentStatus === 'Paid') this.finishOrder(result);
        else { this.orderService.addToHistory(result); this.paymentError = 'Demo payment failed. Your cart has not been cleared.'; this.isSubmitting = false; }
      },
      error: () => { this.retryCleanupOrderId = id; this.paymentError = 'Unable to confirm demo payment or clear the cart. Retry to safely resume this order.'; this.isSubmitting = false; }
    });
  }
  private finishOrder(order: import('../orders/order.service').ShopOrder): void {
    this.orderService.addToHistory(order);
    this.cartService.clearInMemory();
    this.cartService.load();
    this.orderPlaced = true;
    this.isSubmitting = false;
  }
  ngOnDestroy(): void { if (this.simulationTimer) clearTimeout(this.simulationTimer); this.paymentForm.reset(); }
}
