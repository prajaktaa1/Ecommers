import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CheckoutComponent } from './checkout.component';
import { CartService } from '../cart/cart.service';
import { OrderService } from '../orders/order.service';
import { ProfileService } from '../profile/profile.service';

describe('Demo checkout', () => {
  const address = { fullName: 'ShopAI Demo User', email: 'demo@shopai.local', phone: '9876543210', address: 'Flat 101, Demo Residency, Baner Road', city: 'Pune', state: 'Maharashtra', pincode: '411045' };
  function setup() {
    const cart = { items: () => [{ id: 'sku', price: 100, quantity: 1 }], subtotal: () => 100, clearInMemory: jasmine.createSpy('clear'), load: jasmine.createSpy('load') };
    const orders = { create: jasmine.createSpy('create').and.returnValue(of({ id: 'order', paymentStatus: 'Pending' })), validateCoupon: jasmine.createSpy('validateCoupon').and.returnValue(of({ code: 'SHOPAI10', subtotal: 100, discount: 10, total: 90 })), processDemoPayment: jasmine.createSpy('processDemoPayment').and.returnValue(of({ id: 'order', paymentStatus: 'Paid' })), addToHistory: jasmine.createSpy('history') };
    TestBed.configureTestingModule({ imports: [CheckoutComponent], providers: [provideRouter([]), { provide: CartService, useValue: cart }, { provide: OrderService, useValue: orders }, { provide: ProfileService, useValue: { profile: () => null, load: () => of({ email: address.email, addresses: [] }) } }] });
    const fixture = TestBed.createComponent(CheckoutComponent);
    const component = fixture.componentInstance;
    component.checkoutForm.setValue(address);
    return { component, cart, orders, fixture };
  }
  it('shows shipping errors and focuses the first invalid field when submitted', () => {
    const { component, fixture, orders } = setup();
    component.checkoutForm.reset({ fullName: '', email: 'invalid', phone: '123', address: ' ', city: '', state: '', pincode: '123' });
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(orders.create).not.toHaveBeenCalled();
    expect(Object.values(component.checkoutForm.controls).every(control => control.touched && control.invalid)).toBeTrue();
    expect(fixture.nativeElement.querySelectorAll('.checkout-form__grid small').length).toBe(7);
    expect(fixture.nativeElement.textContent).toContain('Please complete your shipping address before placing the order.');
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('[formControlName="fullName"]'));
    fixture.nativeElement.remove();
  });
  it('requires exactly 10 phone digits and 6 pincode digits', () => {
    const { component } = setup();
    for (const phone of ['987654321', '98765432101', '98765abc10']) { component.checkoutForm.controls.phone.setValue(phone); expect(component.checkoutForm.controls.phone.invalid).toBeTrue(); }
    for (const pin of ['41104', '4110450', '411a45']) { component.checkoutForm.controls.pincode.setValue(pin); expect(component.checkoutForm.controls.pincode.invalid).toBeTrue(); }
  });
  it('places COD with the supplied shipping data without processing a demo payment', () => {
    const { component, orders, cart } = setup();
    component.placeOrder();
    expect(orders.create).toHaveBeenCalledWith(address, 'cod', undefined);
    expect(orders.processDemoPayment).not.toHaveBeenCalled();
    expect(component.orderPlaced).toBeTrue();
    expect(cart.clearInMemory).toHaveBeenCalled();
  });
  it('applies the backend quote and sends only the coupon code with the order', () => {
    const { component, orders } = setup();
    component.couponInput.setValue('SHOPAI10'); component.applyCoupon();
    expect(component.coupon?.discount).toBe(10);
    component.placeOrder();
    expect(orders.create).toHaveBeenCalledWith(address, 'cod', undefined, 'SHOPAI10');
  });
  it('simulates a demo card and sends only last four digits', fakeAsync(() => {
    const { component, cart, orders } = setup(); component.paymentMethod = 'card';
    component.paymentForm.patchValue({ cardholder: 'Demo', cardNumber: '4111 1111 1111 1111', expiry: '12/30', cvv: '123' });
    component.placeOrder(); expect(orders.create).toHaveBeenCalledWith(address, 'card', '1111'); expect(orders.processDemoPayment).not.toHaveBeenCalled(); expect(cart.clearInMemory).not.toHaveBeenCalled(); tick(700);
    expect(orders.create).toHaveBeenCalledWith(address, 'card', '1111'); expect(cart.clearInMemory).toHaveBeenCalled();
    expect(component.paymentForm.value.cardNumber).toBe(''); expect(component.paymentForm.value.cvv).toBe('');
  }));
  it('does not create an order or clear cart for the demo failure card', fakeAsync(() => {
    const { component, cart, orders } = setup(); component.paymentMethod = 'card';
    component.paymentForm.patchValue({ cardholder: 'Demo', cardNumber: '4000 0000 0000 0002', expiry: '12/30', cvv: '123' });
    orders.processDemoPayment.and.returnValue(of({ id: 'order', paymentStatus: 'Failed' }));
    component.placeOrder(); expect(orders.create).toHaveBeenCalledWith(address, 'card', '0002'); tick(700); expect(component.paymentError).toContain('Demo payment failed');
    expect(orders.processDemoPayment).toHaveBeenCalledWith('order'); expect(cart.clearInMemory).not.toHaveBeenCalled();
  }));
  it('retries the same order after payment cleanup fails', fakeAsync(() => {
    const { component, cart, orders } = setup(); component.paymentMethod = 'upi'; component.paymentForm.patchValue({ upi: 'demo@upi' });
    orders.processDemoPayment.and.returnValue(throwError(() => new Error('cleanup pending')));
    component.placeOrder(); tick(700);
    expect(cart.clearInMemory).not.toHaveBeenCalled(); expect(component.paymentError).toContain('Retry');
    orders.processDemoPayment.and.returnValue(of({ id: 'order', paymentStatus: 'Paid' }));
    component.placeOrder();
    expect(orders.create).toHaveBeenCalledTimes(1); expect(orders.processDemoPayment).toHaveBeenCalledTimes(2); expect(cart.clearInMemory).toHaveBeenCalled();
  }));
  it('supports UPI, net banking and COD and retains cart on order failure', fakeAsync(() => {
    const { component, cart, orders } = setup(); component.paymentMethod = 'upi'; component.paymentForm.patchValue({ upi: 'demo@upi' });
    component.placeOrder(); tick(700); expect(orders.create).toHaveBeenCalledWith(address, 'upi', undefined);
    component.paymentMethod = 'netbanking'; component.paymentForm.patchValue({ bank: 'demo-one' }); component.placeOrder(); tick(700);
    expect(orders.create).toHaveBeenCalledWith(address, 'netbanking', undefined);
    cart.clearInMemory.calls.reset(); orders.create.and.returnValue(throwError(() => new Error('offline')));
    component.paymentMethod = 'cod'; component.placeOrder(); tick(0); expect(cart.clearInMemory).not.toHaveBeenCalled();
    orders.create.and.returnValue(of({ id: 'cod' })); component.placeOrder(); tick(0); expect(cart.clearInMemory).toHaveBeenCalled();
  }));
});
