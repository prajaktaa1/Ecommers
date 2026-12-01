import { HttpErrorResponse } from '@angular/common/http';
import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/auth.service';

type PartnerKind = 'supplier' | 'investor';

@Component({
  selector: 'app-partner-auth',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './partner-auth.component.html',
  styleUrl: './partner-auth.component.css'
})
export class PartnerAuthComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly kind = (this.route.snapshot.data['partnerKind'] || 'supplier') as PartnerKind;
  mode: 'login' | 'register' = 'login';
  isSubmitting = false;
  message = '';
  error = '';
  readonly loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });
  readonly registerForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  get title(): string { return this.kind === 'supplier' ? 'Supplier portal' : 'Investor relations'; }
  get description(): string { return this.kind === 'supplier' ? 'Access your ShopAI supplier account or begin your application.' : 'Access your ShopAI investor account or register your interest.'; }
  get roleLabel(): string { return this.kind === 'supplier' ? 'Supplier' : 'Investor'; }

  setMode(mode: 'login' | 'register'): void { this.mode = mode; this.message = ''; this.error = ''; }

  login(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    this.isSubmitting = true; this.error = '';
    this.auth.login(this.loginForm.getRawValue()).pipe(finalize(() => this.isSubmitting = false)).subscribe({
      next: (response) => { this.auth.storeToken(response.accessToken); void this.router.navigateByUrl('/'); },
      error: (error: HttpErrorResponse) => this.error = error.error?.message || 'Unable to sign in right now.'
    });
  }

  register(): void {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    this.isSubmitting = true; this.error = '';
    this.auth.register(this.registerForm.getRawValue()).pipe(finalize(() => this.isSubmitting = false)).subscribe({
      next: () => { this.setMode('login'); this.message = 'Account created. You can sign in now.'; },
      error: (error: HttpErrorResponse) => this.error = error.error?.message || 'Unable to create your account right now.'
    });
  }
}
