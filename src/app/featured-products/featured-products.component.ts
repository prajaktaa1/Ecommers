import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';

@Component({
  selector: 'app-featured-products',
  standalone: true,
  imports: [NgFor, ProductCardComponent],
  templateUrl: './featured-products.component.html',
  styleUrl: './featured-products.component.css'
})
export class FeaturedProductsComponent {
  readonly products: ProductCardItem[] = [
    {
      id: 'silk-saree',
      category: 'Sarees',
      name: 'Embroidered Festive Saree',
      price: 2899,
      rating: 4.9,
      image: '/images/catalogue-saree.jpg',
      imageAlt: 'Woman wearing a festive embroidered saree'
    },
    {
      id: 'floral-kurti',
      category: 'Kurtis',
      name: 'Everyday Floral Kurti',
      price: 1499,
      rating: 4.7,
      image: '/images/catalogue-kurti.webp',
      imageAlt: 'Floral kurti styled for everyday wear'
    },
    {
      id: 'rose-gold-set',
      category: 'Jewellery',
      name: 'Rose Gold Jewellery Set',
      price: 2199,
      rating: 4.8,
      image: '/images/catalogue-jewellery-set.jpg',
      imageAlt: 'Rose gold jewellery set with earrings and necklace'
    },
    {
      id: 'baby-care',
      category: 'Baby Care',
      name: 'Baby Care Essentials Kit',
      price: 1799,
      rating: 4.8,
      image: '/images/catalogue-baby-care.jpg',
      imageAlt: 'Baby care essentials arranged in a nursery setting'
    }
  ];
}
