import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LoginComponent } from './login.component';

describe('Email login', () => {
  it('validates fields, toggles the password, reports invalid credentials and opens profile on success', async () => {
    await TestBed.configureTestingModule({ imports: [LoginComponent], providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
    component.onSubmit();
    expect(component.loginForm.invalid).toBeTrue();
    component.loginForm.setValue({ email: 'bad-email', password: 'x' });
    expect(component.loginForm.invalid).toBeTrue();
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('.auth-password-toggle');
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[formControlName="password"]').type).toBe('text');
    component.loginForm.setValue({ email: 'demo@shopai.local', password: 'ShopAI@123' });
    component.onSubmit();
    http.expectOne(request => request.url.endsWith('/api/auth/login')).flush({ message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });
    expect(component.errorMessage).toBe('Invalid email or password.');
    component.onSubmit();
    http.expectOne(request => request.url.endsWith('/api/auth/login')).flush({ accessToken: 'test-token', message: 'Login successful' });
    expect(localStorage.getItem('shopai_access_token')).toBe('test-token');
    expect(navigate).toHaveBeenCalledWith('/profile');
    localStorage.removeItem('shopai_access_token');
    http.verify();
  });
});
