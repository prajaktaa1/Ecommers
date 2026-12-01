import { authGuard } from './auth/auth.guard';
import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth/auth.service';
import { HomeComponent } from './home/home.component';
import { AiStyleAssistantComponent } from './ai-style-assistant/ai-style-assistant.component';
import { ProductListingComponent } from './product-listing/product-listing.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { RegisterComponent } from './register/register.component';
import { WishlistComponent } from './wishlist/wishlist.component';
import { CartComponent } from './cart/cart.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { OrderDetailsComponent } from './orders/order-details.component';
import { OrdersComponent } from './orders/orders.component';
import { ProfileComponent } from './profile/profile.component';
import { AdminProductsComponent } from './admin-products/admin-products.component';
import { adminGuard } from './auth/admin.guard';
import { PartnerAuthComponent } from './partner-auth/partner-auth.component';
import { CustomerAuthComponent } from './customer-auth/customer-auth.component';
import { TryOnComponent } from './try-on/try-on.component';
import { AdminOrdersComponent } from './orders/admin-orders.component';
import { SavedLooksComponent } from './products/saved-looks.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: CustomerAuthComponent, canActivate: [() => inject(AuthService).isAuthenticated() ? inject(Router).createUrlTree(['/profile']) : true] },
  { path: 'register', component: RegisterComponent },
  { path: 'customer-auth', redirectTo: 'login', pathMatch: 'full' },
  { path: 'supplier-auth', component: PartnerAuthComponent, data: { partnerKind: 'supplier' } },
  { path: 'investor-auth', component: PartnerAuthComponent, data: { partnerKind: 'investor' } },
  { path: 'profile', component: ProfileComponent, canActivate: [() => inject(AuthService).isAuthenticated() ? true : inject(Router).createUrlTree(['/login'])] },
  { path: 'saved-looks', component: SavedLooksComponent, canActivate: [authGuard] },
  { path: 'admin/products', component: AdminProductsComponent, canActivate: [adminGuard] },
  { path: 'admin/orders', component: AdminOrdersComponent, canActivate: [adminGuard] },
  { path: 'wishlist', component: WishlistComponent },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'orders', component: OrdersComponent },
  { path: 'orders/:id', component: OrderDetailsComponent },
  { path: 'products', component: ProductListingComponent },
  { path: 'products/:id', component: ProductDetailsComponent },
  { path: 'try-on', component: TryOnComponent },
  { path: 'my-style', component: AiStyleAssistantComponent, canActivate: [authGuard] }
];
