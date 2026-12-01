import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { CustomerAuthComponent } from './customer-auth.component';

describe('Customer mobile login validation', () => {
  it('accepts only a valid ten-digit number and enables Continue', async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerAuthComponent],
      providers: [provideHttpClient(), provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(CustomerAuthComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#customer-phone');
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(button.disabled).toBeTrue();

    input.value = '987a65';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(input.value).toBe('98765');
    expect(button.disabled).toBeTrue();
    expect(fixture.nativeElement.querySelector('#phone-help').textContent).toContain('5/10');

    input.value = '1876543210';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(button.disabled).toBeTrue();

    input.value = '9876543210';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();
    expect(fixture.nativeElement.querySelector('#phone-help').textContent).toContain('10/10');
  });
});
