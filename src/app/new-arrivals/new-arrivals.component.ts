import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';

@Component({
  selector: 'app-new-arrivals',
  standalone: true,
  imports: [NgFor, ProductCardComponent],
  templateUrl: './new-arrivals.component.html',
  styleUrl: './new-arrivals.component.css'
})
export class NewArrivalsComponent {
  readonly products: ProductCardItem[] = [
    {
      id: 'silk-saree',
      category: 'Sarees',
      name: 'Ruby Occasion Saree',
      price: 3499,
      rating: 4.8,
      image: '/product-images/arrival-saree.jpg',
      imageAlt: 'Ruby occasion saree on a fashion model'
    },
    {
      id: 'block-heels',
      category: 'Footwear',
      name: 'Floral Stiletto Heels',
      price: 1699,
      rating: 4.7,
      image: '/images/catalogue-footwear.jpg',
      imageAlt: 'Floral stiletto heels photographed in a studio'
    },
    {
      id: 'matte-lipstick',
      category: 'Makeup',
      name: 'Velvet Matte Lipstick Duo',
      price: 899,
      rating: 4.6,
      image: '/images/catalogue-makeup.jpg',
      imageAlt: 'Velvet matte makeup essentials arranged for a beauty look'
    },
    {
      id: 'baby-romper',
      category: 'Baby Clothing',
      name: 'Baby Cotton Romper Set',
      price: 1199,
      rating: 4.9,
      image: '/images/catalogue-baby-romper.jpg',
      imageAlt: 'Cotton baby romper photographed as a clean flat lay'
    }
  ];
}
