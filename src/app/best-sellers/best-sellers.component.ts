import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';

@Component({
  selector: 'app-best-sellers',
  standalone: true,
  imports: [NgFor, ProductCardComponent],
  templateUrl: './best-sellers.component.html',
  styleUrl: './best-sellers.component.css'
})
export class BestSellersComponent {
  readonly products: ProductCardItem[] = [
    {
      id: 'occasion-handbag',
      category: 'Bags',
      name: 'Embellished Occasion Handbag',
      price: 2599,
      rating: 4.9,
      image: '/images/bag.jpg',
      imageAlt: 'Premium occasion handbag with jewellery-inspired details'
    },
    {
      id: 'block-heels',
      category: 'Footwear',
      name: 'Comfort Block Heel Sandals',
      price: 1899,
      rating: 4.7,
      image: '/images/catalogue-block-heels.jpg',
      imageAlt: 'Pair of comfort block heel sandals photographed on white'
    },
    {
      id: 'cleansing-brush',
      category: 'Beauty Electronics',
      name: 'Facial Cleansing Brush Device',
      price: 2299,
      rating: 4.8,
      image: '/product-images/seller-beauty-device.jpg',
      imageAlt: 'Compact facial cleansing brush beauty device'
    },
    {
      id: 'baby-sleepwear',
      category: 'Baby Clothing',
      name: 'Baby Fleece Sleepwear',
      price: 1399,
      rating: 4.8,
      image: '/images/catalogue-baby-wear.jpg',
      imageAlt: 'Baby fleece sleepwear in a controlled product setting'
    }
  ];
}
