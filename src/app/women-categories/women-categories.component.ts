import { NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-women-categories',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink],
  templateUrl: './women-categories.component.html',
  styleUrl: './women-categories.component.css'
})
export class WomenCategoriesComponent {
  readonly categories = [
    { name: 'Sarees', category: 'Sarees', image: '/images/catalogue-saree.jpg' },
    { name: 'Kurtis', category: 'Kurtis', image: '/images/catalogue-kurti.webp' },
    { name: 'Western Wear', category: 'Western Wear', image: '' },
    { name: 'Jewellery', category: 'Jewellery', image: '/images/catalogue-jewellery-set.jpg' },
    { name: 'Beauty', category: 'Beauty', image: '/images/catalogue-makeup.jpg' },
    { name: 'Bags', category: 'Bags', image: '/images/bag.jpg' },
    { name: 'Footwear', category: 'Footwear', image: '/images/catalogue-block-heels.jpg' },
    { name: 'Wedding', category: 'Wedding', image: '/product-images/arrival-saree.jpg' }
  ];
  readonly picks = [
    { name: 'Makeup', query: 'makeup' }, { name: 'Skincare', query: 'skincare' },
    { name: 'Fragrance', query: 'fragrance' }, { name: 'Handbags', query: 'handbag' },
    { name: 'Footwear', query: 'footwear' }, { name: 'Jewellery', query: 'jewellery' },
    { name: 'Baby Essentials', query: 'baby' }
  ];
}
