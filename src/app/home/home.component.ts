import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AiStyleAssistantComponent } from '../ai-style-assistant/ai-style-assistant.component';
import { FooterComponent } from '../footer/footer.component';
import { HeroComponent } from '../hero/hero.component';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';
import { ProductApiService } from '../products/product-api.service';
import { ProductCatalogItem } from '../models/product-catalog.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    NgFor,
    NgIf,
    RouterLink,
    ProductCardComponent,
    AiStyleAssistantComponent,
    FooterComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css', './home-extras.css', './home-marketplace.css']
})
export class HomeComponent {
  private readonly productApi = inject(ProductApiService);
  trendingProducts: ProductCatalogItem[] = [];
  offerProducts: ProductCatalogItem[] = [];
  beautyProducts: ProductCatalogItem[] = [];
  newArrivalProducts: ProductCatalogItem[] = [];
  budgetProducts: ProductCatalogItem[] = [];
  topRatedProducts: ProductCatalogItem[] = [];
  weddingProducts: ProductCatalogItem[] = [];
  babyProducts: ProductCatalogItem[] = [];
  isLoading = true;
  readonly weddingEdits = [
    { label: 'Bridal Sarees', section: 'bridal-sarees', image: '/product-images/sarees/bridal-saree-1.webp' },
    { label: 'Wedding Jewellery', section: 'wedding-jewellery', image: '/product-images/jewellery/bridal-jewellery-1.jpg' },
    { label: 'Party Wear', section: 'party-sarees', image: '/product-images/sarees/party-wear-saree-1.webp' },
    { label: 'Heels & Bags', section: null, image: '/product-images/footwear/heels-1.webp' }
  ];
  readonly babyEdits = [
    { label: 'Baby Clothing', image: '/product-images/baby-kids/baby-clothing-1.jpg' },
    { label: 'Girls Dresses', image: '/product-images/baby-kids/girls-dresses-1.webp' },
    { label: 'Toys', image: '/product-images/baby-kids/toys-1.webp' },
    { label: 'Baby Care', image: '/product-images/baby-kids/baby-care-1.webp' },
    { label: 'Mother & Baby', image: '/product-images/baby-kids/mother-baby-1.webp' }
  ];
  readonly offerEdits = [
    { label: 'Best Deals', section: 'best-deals' },
    { label: 'Under ₹999', section: 'under-999' },
    { label: 'Top Rated', section: 'top-rated' }
  ];

  constructor() {
    this.productApi.getProducts().subscribe({
      next: (products) => {
        const available = products.filter((product) => product.stock > 0);
        this.trendingProducts = [...available].sort((left, right) => right.rating - left.rating).slice(0, 4);
        this.offerProducts = available.filter((product) => product.discount > 0).sort((left, right) => right.discount - left.discount).slice(0, 4);
        this.budgetProducts = available.filter((product) => product.price < 999).slice(0, 4);
        this.topRatedProducts = [...available].sort((left, right) => right.rating - left.rating).slice(4, 8);
        this.weddingProducts = available.filter((product) => /wedding|bridal/i.test([product.name, product.subcategory, ...(product.occasion || []), ...(product.tags || [])].join(' '))).slice(0, 4);
        this.babyProducts = available.filter((product) => product.category === 'Baby & Kids').slice(0, 4);
        this.newArrivalProducts = [...available].sort((left, right) => Date.parse((right as ProductCatalogItem & { createdAt?: string }).createdAt || '') - Date.parse((left as ProductCatalogItem & { createdAt?: string }).createdAt || '') || 0).slice(0, 4);
        const beauty = available.filter((product) => product.category === 'Beauty');
        const selectedBeautyIds = new Set<string>();
        this.beautyProducts = [/makeup|lipstick/i, /skincare/i, /fragrance/i, /beauty electronics/i]
          .map((type) => {
            const match = beauty.find((product) => !selectedBeautyIds.has(product.id) && type.test(`${product.subcategory} ${product.name}`));
            if (match) selectedBeautyIds.add(match.id);
            return match;
          })
          .filter((product): product is ProductCatalogItem => !!product);
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  toProductCard(product: ProductCatalogItem): ProductCardItem {
    return { id: product.id, category: product.subcategory, name: product.name, price: product.price, originalPrice: product.discount ? Math.round(product.price / (1 - product.discount / 100)) : undefined, discount: product.discount, rating: product.rating, image: product.image, imageAlt: product.name, stock: product.stock };
  }
}
