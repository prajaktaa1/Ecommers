import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { Profile, ProfileService, SavedAddress } from './profile.service';
import { ProfileComponent } from './profile.component';

describe('Profile dashboard', () => {
  it('keeps details and address forms closed until requested and saves changes', async () => {
    const address: SavedAddress = { id: '1', fullName: 'ShopAI User', phone: '9876543210', address: 'Street', city: 'City', state: 'State', pincode: '123456', isDefault: true };
    const profile: Profile = { id: 'user', fullName: 'ShopAI User', email: 'user@example.com', phone: '9876543210', addresses: [address] };
    const service = {
      profile: signal(profile),
      load: jasmine.createSpy('load').and.returnValue(of(profile)),
      updateProfile: jasmine.createSpy('updateProfile').and.returnValue(of(profile)),
      updateAddress: jasmine.createSpy('updateAddress').and.returnValue(of(address)),
      addAddress: jasmine.createSpy('addAddress').and.returnValue(of(address)),
      removeAddress: jasmine.createSpy('removeAddress').and.returnValue(of(undefined))
    };
    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [provideRouter([]), { provide: ProfileService, useValue: service }, { provide: AuthService, useValue: { logout: () => {} } }]
    }).compileComponents();
    const fixture = TestBed.createComponent(ProfileComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('form')).toBeNull();

    fixture.componentInstance.startEditingDetails();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[formControlName="fullName"]')).not.toBeNull();
    fixture.componentInstance.saveDetails();
    expect(service.updateProfile).toHaveBeenCalled();
    expect(fixture.componentInstance.editingDetails).toBeFalse();

    fixture.componentInstance.editAddress(address);
    expect(fixture.componentInstance.showAddressForm).toBeTrue();
    fixture.componentInstance.saveAddress();
    expect(service.updateAddress).toHaveBeenCalledWith('1', jasmine.objectContaining({ city: 'City' }));
    expect(fixture.componentInstance.showAddressForm).toBeFalse();

    fixture.componentInstance.addAddress();
    expect(fixture.componentInstance.showAddressForm).toBeTrue();
    fixture.componentInstance.cancelAddress();
    expect(fixture.componentInstance.showAddressForm).toBeFalse();
  });
});
