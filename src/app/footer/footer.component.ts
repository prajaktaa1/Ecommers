import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [NgFor, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  readonly accountLinks = [
    { label: 'My Orders', route: '/orders' },
    { label: 'Wishlist', route: '/wishlist' }
  ];
  readonly womenCategories = ['Sarees', 'Dresses / Kurtis', 'Jewellery', 'Makeup', 'Footwear'];
  readonly babyCategories = ['Baby Clothing', 'Baby Care', 'Feeding Essentials', 'Nursery Picks'];
  readonly contactItems = ['help@shopai.com', '+91 98765 43210', 'Mon-Sat | 9:00 AM - 7:00 PM'];
  readonly currentYear = 2026;
}
