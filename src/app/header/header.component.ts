import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { WishlistService } from '../wishlist/wishlist.service';
import { CartService } from '../cart/cart.service';
import { ProfileService } from '../profile/profile.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  readonly authService = inject(AuthService);
  readonly wishlistService = inject(WishlistService);
  readonly cartService = inject(CartService);
  readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  searchQuery = '';

  profileMenuOpen = false;

  readonly navigationItems = [
    { label: 'Women', route: '/products', queryParams: { category: 'Women' }, groups: [{ title: 'Shop Women', links: ['Dresses & Kurtis', 'Ethnic Wear', 'Occasion Picks'] }, { title: 'Trending', links: ['New Arrivals', 'Workwear', 'Complete the Look'] }] },
    { label: 'Sarees', route: '/products', queryParams: { category: 'Sarees' }, groups: [{ title: 'Saree Styles', links: ['Silk Sarees', 'Festive Sarees', 'Everyday Drapes'] }, { title: 'Shop By Occasion', links: ['Wedding Edit', 'Party Ready', 'Gifting Picks'] }] },
    { label: 'Jewellery', route: '/products', queryParams: { category: 'Jewellery' }, groups: [{ title: 'Jewellery', links: ['Necklaces', 'Earrings', 'Bangles & Bracelets'] }, { title: 'Collections', links: ['Temple Jewellery', 'Rose Gold', 'Statement Pieces'] }] },
    { label: 'Beauty', route: '/products', queryParams: { category: 'Beauty' }, groups: [{ title: 'Beauty & Makeup', links: ['Lipsticks', 'Skincare', 'Beauty Devices'] }, { title: 'Explore', links: ['Soft Glam', 'Everyday Beauty', 'Top Rated'] }] },
    { label: 'Bags', route: '/products', queryParams: { category: 'Bags' }, groups: [{ title: 'Bags', links: ['Totes', 'Sling Bags', 'Clutches'] }, { title: 'Pick A Style', links: ['Workday', 'Occasion', 'Everyday Carry'] }] },
    { label: 'Footwear', route: '/products', queryParams: { category: 'Footwear' }, groups: [{ title: 'Footwear', links: ['Heels', 'Flats', 'Sandals'] }, { title: 'Shop By Need', links: ['Wedding Ready', 'Comfort First', 'Daily Wear'] }] },
    { label: 'Baby & Kids', route: '/products', queryParams: { category: 'Baby & Kids' }, groups: [{ title: 'Baby', links: ['Baby Clothing', 'Care Essentials', 'Gifting'] }, { title: 'Kids', links: ['Girls Fashion', 'Outing Sets', 'Sleepwear'] }] },
    { label: 'AI Stylist', route: '/my-style', queryParams: {}, groups: [{ title: 'Style With ShopAI', links: ['Occasion Looks', 'Saree Matches', 'Complete the Look'] }, { title: 'Get Inspired', links: ['Beauty Pairings', 'Baby Outfit Ideas', 'Style Edits'] }] },
    { label: 'Offers', route: '/products', queryParams: { category: 'Offers' }, groups: [{ title: 'Deals', links: ['Top Rated Picks', 'New Arrivals', 'Gift Ideas'] }, { title: 'Shop Smart', links: ['Women Offers', 'Beauty Offers', 'Baby Offers'] }] }
  ];

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  submitSearch(event: SubmitEvent): void {
    event.preventDefault();
    const query = this.searchQuery.trim();
    void this.router.navigate(['/products'], { queryParams: query ? { q: query } : {} });
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  closeProfileMenu(): void {
    this.profileMenuOpen = false;
  }

  logout(): void {
    this.closeProfileMenu();
    this.authService.logout();
  }

  navigateToCategory(event: Event, route: string, queryParams: Record<string, string | undefined>): void {
    event.preventDefault();
    void this.router.navigate([route], { queryParams });
  }
}
