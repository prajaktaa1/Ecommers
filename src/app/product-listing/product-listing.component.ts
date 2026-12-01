import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { ProductCatalogItem } from '../models/product-catalog.model';
import { ProductApiService } from '../products/product-api.service';
import type { SearchIntent } from '../products/product-api.service';
import { Subscription } from 'rxjs';
import { ProductCardComponent, ProductCardItem } from '../product-card/product-card.component';
import { WomenCategoriesComponent } from '../women-categories/women-categories.component';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating' | 'discount-high';
interface ProductFilters { category: string; price: string; size: string; color: string; material: string; occasion: string; rating: string; ageRange: string; discount: string; }
type FilterKey = keyof ProductFilters;

@Component({ selector: 'app-product-listing', standalone: true, imports: [NgFor, NgIf, RouterLink, ProductCardComponent, WomenCategoriesComponent], templateUrl: './product-listing.component.html', styleUrl: './product-listing.component.css' })
export class ProductListingComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly productApi = inject(ProductApiService);
  sortOption: SortOption = 'featured';
  searchQuery = '';
  searchIntent: SearchIntent | null = null;
  searchError = '';
  isSearchLoading = false;
  private searchResultIds: Set<string> | null = null;
  private searchSubscription?: Subscription;
  activeCategory = '';
  activeSubcategory = '';
  activeSection = '';
  readonly offerEdits = [
    { label: 'Best Deals', key: 'best-deals', image: '/product-images/sarees/bridal-saree-1.webp' },
    { label: 'Under ₹999', key: 'under-999', image: '/product-images/beauty/makeup-1.webp' },
    { label: 'Under ₹1999', key: 'under-1999', image: '/product-images/bags/sling-bags-1.webp' },
    { label: 'Top Rated Deals', key: 'top-rated', image: '/product-images/jewellery/bridal-jewellery-1.jpg' },
    { label: 'Fashion Offers', key: 'fashion', image: '/product-images/sarees/designer-saree-1.webp' },
    { label: 'Beauty Offers', key: 'beauty', image: '/product-images/beauty/fragrance-1.webp' }
  ];
  readonly weddingEdits = [
    { label: 'Bridal Sarees', key: 'bridal-sarees', image: '/product-images/sarees/bridal-saree-1.webp' },
    { label: 'Wedding Jewellery', key: 'wedding-jewellery', image: '/product-images/jewellery/bridal-jewellery-1.jpg' },
    { label: 'Party Wear Sarees', key: 'party-sarees', image: '/product-images/sarees/party-wear-saree-1.webp' },
    { label: 'Designer Sarees', key: 'designer-sarees', image: '/product-images/sarees/designer-saree-1.webp' },
    { label: 'Heels & Ethnic Footwear', key: 'wedding-footwear', image: '/product-images/footwear/ethnic-footwear-1.webp' },
    { label: 'Clutches', key: 'clutches', image: '/product-images/bags/clutches-1.webp' },
    { label: 'Makeup & Fragrance', key: 'makeup-fragrance', image: '/product-images/beauty/makeup-1.webp' },
    { label: 'Wedding Guest Looks', key: 'guest-looks', image: '/product-images/sarees/banarasi-green-1.jpg' }
  ];
  readonly sareeEdits = [
    { label: 'Banarasi', subcategory: 'Banarasi Saree', image: '/product-images/sarees/banarasi-green-1.jpg' },
    { label: 'Cotton', subcategory: 'Cotton Saree', image: '/product-images/sarees/cotton-saree-1.jpg' },
    { label: 'Silk / Organza', subcategory: 'silk-organza', image: '/product-images/sarees/organza-lilac-1.jpg' },
    { label: 'Georgette', subcategory: 'Georgette Saree', image: '/product-images/sarees/georgette-saree-1.webp' },
    { label: 'Chiffon', subcategory: 'Chiffon Saree', image: '/product-images/sarees/chiffon-saree-1.webp' },
    { label: 'Net', subcategory: 'Net Saree', image: '/product-images/sarees/net-saree-1.webp' },
    { label: 'Bridal', subcategory: 'Bridal Saree', image: '/product-images/sarees/bridal-saree-1.webp' },
    { label: 'Party Wear', subcategory: 'Party Wear Saree', image: '/product-images/sarees/party-wear-saree-1.webp' },
    { label: 'Printed', subcategory: 'Printed Saree', image: '/product-images/sarees/printed-saree-1.webp' },
    { label: 'Designer', subcategory: 'Designer Saree', image: '/product-images/sarees/designer-saree-1.webp' }
  ];
  readonly jewelleryEdits = [
    { label: 'Gold Jewellery', subcategory: 'Gold Jewellery', image: '/product-images/jewellery/gold-jewellery-1.webp' },
    { label: 'Silver Jewellery', subcategory: 'Silver Jewellery', image: '/product-images/jewellery/silver-jewellery-1.webp' },
    { label: 'Diamond Jewellery', subcategory: 'Diamond Jewellery', image: '/product-images/jewellery/diamond-jewellery-1.webp' },
    { label: 'Earrings', subcategory: 'Earrings', image: '/product-images/jewellery/earrings-1.jpg' },
    { label: 'Necklaces', subcategory: 'Necklaces', image: '/product-images/jewellery/necklaces-1.webp' },
    { label: 'Bangles', subcategory: 'Bangles', image: '/product-images/jewellery/bangles-1.webp' },
    { label: 'Rings', subcategory: 'Rings', image: '/product-images/jewellery/rings-1.webp' },
    { label: 'Bridal Jewellery', subcategory: 'Bridal Jewellery', image: '/product-images/jewellery/bridal-jewellery-1.jpg' },
    { label: 'Daily Wear Jewellery', subcategory: 'Daily Wear Jewellery', image: '/product-images/jewellery/daily-wear-jewellery-1.webp' },
    { label: 'Fashion Jewellery', subcategory: 'Fashion Jewellery', image: '/product-images/jewellery/fashion-jewellery-1.webp' }
  ];
  readonly beautyEdits = [
    { label: 'Skincare', subcategory: 'Skincare', image: '/product-images/beauty/skincare-1.webp' },
    { label: 'Makeup', subcategory: 'Makeup', image: '/product-images/beauty/makeup-1.webp' },
    { label: 'Fragrance', subcategory: 'Fragrance', image: '/product-images/beauty/fragrance-1.webp' },
    { label: 'Hair Care', subcategory: 'Hair Care', image: '/product-images/beauty/hair-care-1.webp' },
    { label: 'Bath & Body', subcategory: 'Bath & Body', image: '/product-images/beauty/bath-body-1.webp' },
    { label: 'Nail Care', subcategory: 'Nail Care', image: '/product-images/beauty/nail-care-1.webp' },
    { label: 'Beauty Tools', subcategory: 'Beauty Tools', image: '/product-images/beauty/beauty-tools-1.webp' },
    { label: 'Beauty Electronics', subcategory: 'Beauty Electronics', image: '/product-images/beauty/beauty-electronics-1.jpg' }
  ];
  readonly makeupEdits = [
    ['Lipstick', '/product-images/beauty/makeup-1.webp'], ['Foundation', '/product-images/beauty/demo-foundation.png'],
    ['Concealer', '/product-images/beauty/demo-concealer.png'], ['Blush', '/product-images/beauty/makeup-2.webp'],
    ['Highlighter', '/product-images/beauty/demo-highlighter.png'], ['Eyeshadow', '/product-images/beauty/demo-eyeshadow.png'],
    ['Eyeliner', '/product-images/beauty/demo-eyeliner.png'], ['Kajal', '/product-images/beauty/demo-kajal.png'],
    ['Mascara', '/product-images/beauty/demo-mascara.png'], ['Compact Powder', '/product-images/beauty/demo-compact-powder.png'],
    ['Makeup Kits', '/product-images/beauty/demo-makeup-kit.png'], ['Makeup Brushes', '/product-images/beauty/beauty-tools-1.webp'],
    ['Beauty Blenders', '/product-images/beauty/beauty-tools-2.webp']
  ].map(([label, image]) => ({ label, subcategory: label, image }));
  readonly electronicsEdits = [
    ['Hair Straightener', '/product-images/beauty/demo-straightener.png'], ['Hair Curler', '/product-images/beauty/demo-curler.png'],
    ['Hair Dryer', '/product-images/beauty/demo-dryer.png'], ['Facial Steamer', '/product-images/beauty/beauty-electronics-2.webp'],
    ['Face Massager', '/product-images/beauty/demo-massager.png'], ['Trimmer / Grooming Device', '/product-images/beauty/demo-trimmer.png'],
    ['Beauty Devices', '/product-images/beauty/beauty-electronics-1.jpg']
  ].map(([label, image]) => ({ label, subcategory: label, image }));
  readonly girlsEdits = [
    ['Girls Western Dresses', '/product-images/baby-kids/demo-western-dress.png'], ['Party Dresses', '/product-images/baby-kids/demo-party-dress.png'],
    ['Casual Dresses', '/product-images/baby-kids/demo-casual-dress.png'], ['Frocks', '/product-images/baby-kids/demo-frock.png'],
    ['Co-ord Sets', '/product-images/baby-kids/demo-coord.png']
  ].map(([label, image]) => ({ label, subcategory: label, image }));
  readonly bagEdits = [
    { label: 'Handbags', subcategory: 'Handbags', image: '/product-images/bags/handbags-1.webp' },
    { label: 'Sling Bags', subcategory: 'Sling Bags', image: '/product-images/bags/sling-bags-1.webp' },
    { label: 'Tote Bags', subcategory: 'Tote Bags', image: '/product-images/bags/tote-bags-1.webp' },
    { label: 'Shoulder Bags', subcategory: 'Shoulder Bags', image: '/product-images/bags/shoulder-bags-1.webp' },
    { label: 'Clutches', subcategory: 'Clutches', image: '/product-images/bags/clutches-1.webp' },
    { label: 'Backpacks', subcategory: 'Backpacks', image: '/product-images/bags/backpacks-1.webp' },
    { label: 'Wallets', subcategory: 'Wallets', image: '/product-images/bags/wallets-1.webp' },
    { label: 'Laptop Bags', subcategory: 'Laptop Bags', image: '/product-images/bags/laptop-bags-1.webp' }
  ];
  readonly footwearEdits = [
    { label: 'Heels', subcategory: 'Heels', image: '/product-images/footwear/heels-1.webp' },
    { label: 'Flats', subcategory: 'Flats', image: '/product-images/footwear/flats-1.webp' },
    { label: 'Sandals', subcategory: 'Sandals', image: '/product-images/footwear/sandals-1.webp' },
    { label: 'Sneakers', subcategory: 'Sneakers', image: '/product-images/footwear/sneakers-1.webp' },
    { label: 'Ethnic Footwear', subcategory: 'Ethnic Footwear', image: '/product-images/footwear/ethnic-footwear-1.webp' },
    { label: 'Slippers', subcategory: 'Slippers', image: '/product-images/footwear/slippers-1.webp' },
    { label: 'Boots', subcategory: 'Boots', image: '/product-images/footwear/boots-1.webp' },
    { label: 'Sports Shoes', subcategory: 'Sports Shoes', image: '/product-images/footwear/sports-shoes-1.webp' }
  ];
  readonly babyKidsEdits = [
    { label: 'Baby Clothing', subcategory: 'Baby Clothing', image: '/product-images/baby-kids/baby-clothing-1.jpg' },
    { label: 'Girls Dresses', subcategory: 'Girls Dresses', image: '/product-images/baby-kids/girls-dresses-1.webp' },
    { label: 'Boys Clothing', subcategory: 'Boys Clothing', image: '/product-images/baby-kids/boys-clothing-1.webp' },
    { label: 'Baby Footwear', subcategory: 'Baby Footwear', image: '/product-images/baby-kids/baby-footwear-1.webp' },
    { label: 'Kids Footwear', subcategory: 'Kids Footwear', image: '/product-images/baby-kids/kids-footwear-1.webp' },
    { label: 'Baby Care', subcategory: 'Baby Care', image: '/product-images/baby-kids/baby-care-1.webp' },
    { label: 'Feeding Essentials', subcategory: 'Feeding Essentials', image: '/product-images/baby-kids/feeding-essentials-1.webp' },
    { label: 'Toys', subcategory: 'Toys', image: '/product-images/baby-kids/toys-1.webp' },
    { label: 'School Essentials', subcategory: 'School Essentials', image: '/product-images/baby-kids/school-essentials-1.webp' },
    { label: 'Mother & Baby', subcategory: 'Mother & Baby', image: '/product-images/baby-kids/mother-baby-1.webp' }
  ];
  filters: ProductFilters = this.createEmptyFilters();
  products: ProductCatalogItem[] = [];
  isLoading = true;
  readonly priceOptions = [{ label: 'Under Rs. 1,000', value: 'under-1000' }, { label: 'Rs. 1,000 to Rs. 2,000', value: '1000-2000' }, { label: 'Over Rs. 2,000', value: 'over-2000' }];

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const query = (params.get('q') ?? '').trim();
      if (query !== this.searchQuery) {
        this.searchSubscription?.unsubscribe();
        this.searchQuery = query;
        this.searchResultIds = null;
        this.searchIntent = null;
        this.searchError = '';
        this.isSearchLoading = false;
        if (query && typeof this.productApi.searchProducts === 'function') {
          this.searchResultIds = new Set();
          this.isSearchLoading = true;
          this.searchSubscription = this.productApi.searchProducts(query).subscribe({
            next: (result) => { this.searchResultIds = new Set(result.products.map((product) => product.id)); this.searchIntent = result.intent; this.isSearchLoading = false; },
            error: () => { this.searchError = 'Search is temporarily unavailable. Please try again.'; this.isSearchLoading = false; }
          });
        }
      }
      this.activeCategory = (params.get('category') ?? '').trim();
      this.activeSubcategory = (params.get('subcategory') ?? '').trim();
      this.activeSection = (params.get('section') ?? '').trim();
      if (!['women', 'offers'].includes(this.activeCategory.toLowerCase())) this.filters.discount = '';
    });
    this.productApi.getProducts().subscribe({
      next: (products) => { this.products = products; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

  get categoryOptions(): string[] { return this.distinct(this.products.map((product) => product.category)); }
  get sizeOptions(): string[] { return this.distinct(this.products.flatMap((product) => product.size)); }
  get colorOptions(): string[] { return this.distinct(this.products.flatMap((product) => product.color)); }
  get materialOptions(): string[] { return this.distinct(this.products.map((product) => product.material)); }
  get occasionOptions(): string[] { return this.distinct(this.products.flatMap((product) => product.occasion)); }
  get ageRangeOptions(): string[] { return this.distinct(this.products.flatMap((product) => product.ageRange ? [product.ageRange] : [])); }
  get resultCount(): number { return this.filteredProducts.length; }
  get searchChips(): string[] {
    const i = this.searchIntent;
    if (!i) return [];
    return [i.category, i.subcategory, i.budget !== null ? `Up to ₹${i.budget}` : null, i.color, i.material, i.occasion, i.age !== null ? `Age ${i.age}` : null, i.rating !== null ? `${i.rating}+ rating` : null, i.discount !== null ? `${i.discount}%+ off` : null, ...i.keywords].filter((value): value is string => !!value);
  }
  get displayProducts(): ProductCatalogItem[] { return this.sortProducts(this.filteredProducts); }
  get editorialEdits() { return this.activeCategory.toLowerCase() === 'offers' ? this.offerEdits : this.weddingEdits; }
  get editorialSections() {
    return this.editorialEdits.map((edit) => ({ ...edit, products: this.displayProducts.filter((product) => this.matchesEditorialSection(product, edit.key)) })).filter((group) => group.products.length > 0);
  }
  get sareeSections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.sareeEdits.map((edit) => ({ label: `${edit.label} Sarees`, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Sarees', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const subcategory = product.subcategory.trim().toLowerCase();
      const index = groups.findIndex((group) => group.subcategory === 'silk-organza' ? subcategory === 'silk saree' || subcategory === 'organza saree' : group.subcategory.toLowerCase() === subcategory);
      (index < 0 ? other : groups[index]).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }
  get jewellerySections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.jewelleryEdits.map((edit) => ({ label: edit.label, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Jewellery', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const group = groups.find((item) => item.subcategory.toLowerCase() === product.subcategory.trim().toLowerCase());
      (group || other).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }
  get beautySections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.beautyEdits.map((edit) => ({ label: edit.label, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Beauty', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const group = groups.find((item) => this.subcategoryMatches(product, item.subcategory));
      (group || other).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }
  get bagSections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.bagEdits.map((edit) => ({ label: edit.label, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Bags', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const group = groups.find((item) => item.subcategory.toLowerCase() === product.subcategory.trim().toLowerCase());
      (group || other).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }
  get footwearSections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.footwearEdits.map((edit) => ({ label: edit.label, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Footwear', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const group = groups.find((item) => item.subcategory.toLowerCase() === product.subcategory.trim().toLowerCase());
      (group || other).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }
  get babyKidsSections(): { label: string; subcategory: string; products: ProductCatalogItem[] }[] {
    const groups = this.babyKidsEdits.map((edit) => ({ label: edit.label, subcategory: edit.subcategory, products: [] as ProductCatalogItem[] }));
    const other = { label: 'More Baby & Kids', subcategory: '', products: [] as ProductCatalogItem[] };
    for (const product of this.displayProducts) {
      const group = groups.find((item) => this.subcategoryMatches(product, item.subcategory));
      (group || other).products.push(product);
    }
    return [...groups, other].filter((group) => group.products.length > 0);
  }

  toProductCard(product: ProductCatalogItem): ProductCardItem { return { id: product.id, category: product.subcategory, name: product.name, price: product.price, originalPrice: Math.round(product.price / (1 - product.discount / 100)), discount: product.discount, rating: product.rating, image: product.image, imageAlt: product.name, stock: product.stock }; }
  onSortChange(event: Event): void { this.sortOption = (event.target as HTMLSelectElement).value as SortOption; }
  onFilterChange(filter: FilterKey, event: Event): void { this.filters[filter] = (event.target as HTMLSelectElement).value; }
  clearFilters(): void { this.filters = this.createEmptyFilters(); }

  private get filteredProducts(): ProductCatalogItem[] {
    return this.products.filter((product) => this.matchesSearch(product) && this.matchesActiveCategory(product) && this.matchesSubcategory(product) && this.matchesSelectedSection(product) && (!this.filters.category || product.category === this.filters.category) && this.matchesPrice(product.price) && (!this.filters.size || product.size.includes(this.filters.size)) && (!this.filters.color || product.color.includes(this.filters.color)) && (!this.filters.material || product.material === this.filters.material) && (!this.filters.occasion || product.occasion.includes(this.filters.occasion)) && (!this.filters.rating || product.rating >= Number(this.filters.rating)) && (!this.filters.ageRange || product.ageRange === this.filters.ageRange) && (!this.filters.discount || product.discount >= Number(this.filters.discount)));
  }

  private sortProducts(products: ProductCatalogItem[]): ProductCatalogItem[] { const sorted = [...products]; if (this.sortOption === 'price-low') return sorted.sort((left, right) => left.price - right.price); if (this.sortOption === 'price-high') return sorted.sort((left, right) => right.price - left.price); if (this.sortOption === 'rating') return sorted.sort((left, right) => right.rating - left.rating); if (this.sortOption === 'discount-high' || (this.sortOption === 'featured' && this.activeCategory.toLowerCase() === 'offers')) return sorted.sort((left, right) => right.discount - left.discount); return sorted; }
  private matchesSelectedSection(product: ProductCatalogItem): boolean {
    const category = this.activeCategory.toLowerCase();
    if (!this.activeSection || (category !== 'offers' && category !== 'wedding')) return true;
    return this.matchesEditorialSection(product, this.activeSection);
  }
  private matchesEditorialSection(product: ProductCatalogItem, key: string): boolean {
    const category = product.category.toLowerCase();
    const subcategory = product.subcategory.toLowerCase();
    const occasion = product.occasion.map((value) => value.toLowerCase());
    switch (key) {
      case 'best-deals': return product.discount > 0;
      case 'under-999': return product.discount > 0 && product.price < 999;
      case 'under-1999': return product.discount > 0 && product.price < 1999;
      case 'top-rated': return product.discount > 0 && product.rating >= 4.5;
      case 'fashion': return product.discount > 0 && ['women', 'sarees', 'jewellery', 'bags', 'footwear'].includes(category);
      case 'beauty': return product.discount > 0 && category === 'beauty';
      case 'bridal-sarees': return category === 'sarees' && subcategory === 'bridal saree';
      case 'wedding-jewellery': return category === 'jewellery' && (subcategory === 'bridal jewellery' || occasion.includes('wedding') || product.tags.some((tag) => /wedding|bridal/i.test(tag)));
      case 'party-sarees': return category === 'sarees' && subcategory === 'party wear saree';
      case 'designer-sarees': return category === 'sarees' && subcategory === 'designer saree';
      case 'wedding-footwear': return category === 'footwear' && ['heels', 'ethnic footwear'].includes(subcategory) && occasion.some((value) => ['party', 'wedding', 'festive'].includes(value));
      case 'clutches': return category === 'bags' && subcategory === 'clutches';
      case 'makeup-fragrance': return category === 'beauty' && ['makeup', 'lipsticks', 'fragrance'].includes(subcategory);
      case 'guest-looks': return ['women', 'sarees'].includes(category) && occasion.some((value) => ['wedding', 'party', 'festive', 'celebration'].includes(value));
      default: return false;
    }
  }
  private matchesPrice(price: number): boolean { return this.filters.price === 'under-1000' ? price < 1000 : this.filters.price === '1000-2000' ? price >= 1000 && price <= 2000 : this.filters.price === 'over-2000' ? price > 2000 : true; }
  private matchesSubcategory(product: ProductCatalogItem): boolean {
    if (!this.activeSubcategory) return true;
    return this.subcategoryMatches(product, this.activeSubcategory);
  }
  private subcategoryMatches(product: ProductCatalogItem, selected: string): boolean {
    const value = product.subcategory.toLowerCase();
    const target = selected.toLowerCase();
    if (target === 'makeup' && product.category.toLowerCase() === 'beauty') return value === 'makeup' || value === 'lipsticks' || this.makeupEdits.some((edit) => edit.subcategory.toLowerCase() === value);
    if (target === 'beauty electronics' && product.category.toLowerCase() === 'beauty') return value === target || this.electronicsEdits.some((edit) => edit.subcategory.toLowerCase() === value);
    if (target === 'girls dresses' && product.category.toLowerCase() === 'baby & kids') return value === target || this.girlsEdits.some((edit) => edit.subcategory.toLowerCase() === value);
    return target === 'silk-organza' ? value === 'silk saree' || value === 'organza saree' : value === target;
  }
  private matchesSearch(product: ProductCatalogItem): boolean {
    if (!this.searchQuery) return true;
    if (this.searchResultIds !== null) return this.searchResultIds.has(product.id) && product.stock > 0;
    const searchableText = [product.name, product.category, product.subcategory, ...product.tags].join(' ').toLowerCase();
    return searchableText.includes(this.searchQuery.toLowerCase());
  }
  private matchesActiveCategory(product: ProductCatalogItem): boolean {
    if (!this.activeCategory) return true;
    if (this.activeCategory.toLowerCase() === 'offers') return product.discount > 0;
    if (this.activeCategory.toLowerCase() === 'wedding') return this.weddingEdits.some((edit) => this.matchesEditorialSection(product, edit.key));
    const category = this.activeCategory.toLowerCase();
    return product.category.toLowerCase() === category || product.subcategory.toLowerCase() === category;
  }
  private distinct(values: string[]): string[] { return [...new Set(values)].sort(); }
  private createEmptyFilters(): ProductFilters { return { category: '', price: '', size: '', color: '', material: '', occasion: '', rating: '', ageRange: '', discount: '' }; }
}
