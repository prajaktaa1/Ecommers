import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { LoginComponent } from '../login/login.component';

@Component({
  selector: 'app-customer-auth',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, LoginComponent],
  templateUrl: './customer-auth.component.html',
  styleUrl: './customer-auth.component.css'
})
export class CustomerAuthComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  step: 'mobile' | 'registration' = 'mobile';
  showPasswordLogin = false;
  isSubmitting = false;
  errorMessage = '';

  readonly phoneForm = this.formBuilder.nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]]
  });
  readonly registrationForm = this.formBuilder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', Validators.email]
  });

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 10);
    if (input.value !== digits) input.value = digits;
    if (this.phoneForm.controls.phone.value !== digits) this.phoneForm.controls.phone.setValue(digits);
  }

  continueWithPhone(): void {
    if (this.phoneForm.invalid) { this.phoneForm.markAllAsTouched(); return; }
    this.signIn();
  }

  createAccount(): void {
    if (this.registrationForm.invalid) { this.registrationForm.markAllAsTouched(); return; }
    this.signIn(this.registrationForm.getRawValue());
  }

  editNumber(): void {
    this.errorMessage = '';
    this.step = 'mobile';
  }

  private signIn(details?: { fullName: string; email?: string }): void {
    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.mobileLogin(this.phoneForm.controls.phone.value, details)
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe({
        next: (response) => {
          if ('requiresRegistration' in response) { this.step = 'registration'; return; }
          this.authService.storeToken(response.accessToken);
          void this.router.navigateByUrl('/profile');
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage = error.error?.message || 'Unable to complete mobile sign-in. Please try again.';
        }
      });
  }
}
