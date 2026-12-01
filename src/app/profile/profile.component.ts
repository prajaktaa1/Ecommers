import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProfileService, SavedAddress } from './profile.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css', './profile-addresses.component.css']
})
export class ProfileComponent {
  private readonly formBuilder = inject(FormBuilder);
  readonly profileService = inject(ProfileService);
  readonly authService = inject(AuthService);
  editingAddressId: string | null = null;
  editingDetails = false;
  showAddressForm = false;
  message = '';

  readonly detailsForm = this.formBuilder.nonNullable.group({ fullName: ['', Validators.required], phone: [''] });
  readonly addressForm = this.formBuilder.nonNullable.group({
    fullName: ['', Validators.required], phone: ['', Validators.required], address: ['', Validators.required],
    city: ['', Validators.required], state: ['', Validators.required], pincode: ['', Validators.required], isDefault: [false]
  });

  constructor() {
    this.profileService.load().subscribe({ next: (profile) => this.detailsForm.patchValue(profile) });
  }

  saveDetails(): void {
    if (this.detailsForm.invalid) return;
    this.profileService.updateProfile(this.detailsForm.getRawValue()).subscribe({ next: () => { this.editingDetails = false; this.message = 'Profile saved.'; } });
  }

  startEditingDetails(): void { this.editingDetails = true; this.message = ''; }
  cancelEditingDetails(): void {
    const profile = this.profileService.profile();
    if (profile) this.detailsForm.patchValue(profile);
    this.editingDetails = false;
  }

  addAddress(): void { this.cancelAddress(); this.showAddressForm = true; this.message = ''; }

  editAddress(address: SavedAddress): void {
    this.editingAddressId = address.id;
    this.addressForm.patchValue(address);
    this.showAddressForm = true;
    this.message = '';
  }

  saveAddress(): void {
    if (this.addressForm.invalid) return;
    const request = this.editingAddressId
      ? this.profileService.updateAddress(this.editingAddressId, this.addressForm.getRawValue())
      : this.profileService.addAddress(this.addressForm.getRawValue());
    request.subscribe({ next: () => { this.cancelAddress(); this.message = 'Address saved.'; } });
  }

  removeAddress(id: string): void { this.profileService.removeAddress(id).subscribe({ next: () => this.message = 'Address removed.' }); }
  cancelAddress(): void { this.editingAddressId = null; this.showAddressForm = false; this.addressForm.reset({ fullName: '', phone: '', address: '', city: '', state: '', pincode: '', isDefault: false }); }
  requestAccountDeletion(): void { this.message = 'Account deletion requests need secure server-side support. Please contact ShopAI support to continue.'; }
  logout(): void { this.authService.logout(); }
}
