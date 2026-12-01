import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { KidsAgeRange, ProductCatalogItem, ProductAudience } from '../models/product-catalog.model';
import { ProductApiService } from '../products/product-api.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [NgFor, NgIf, ReactiveFormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.css'
})
export class AdminProductsComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productApi = inject(ProductApiService);
  products: ProductCatalogItem[] = [];
  editingId: string | null = null;
  message = '';
  error = '';
  descriptionError = '';
  isGeneratingDescription = false;

  readonly productForm = this.formBuilder.nonNullable.group({
    id: ['', Validators.required], name: ['', Validators.required], category: ['', Validators.required],
    subcategory: ['', Validators.required], audience: ['women' as ProductAudience, Validators.required], ageRange: [''],
    price: [0, [Validators.required, Validators.min(0)]], discount: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    size: ['', Validators.required], color: ['', Validators.required], material: ['', Validators.required],
    occasion: ['', Validators.required], tags: ['', Validators.required], description: [''], stock: [0, [Validators.required, Validators.min(0)]],
    rating: [4.5, [Validators.required, Validators.min(0), Validators.max(5)]], image: ['', Validators.required]
  });

  constructor() { this.loadProducts(); }

  loadProducts(): void {
    this.productApi.getProducts().subscribe({ next: (products) => this.products = products, error: () => this.error = 'Unable to load products.' });
  }

  edit(product: ProductCatalogItem): void {
    this.editingId = product.id;
    this.productForm.patchValue({ ...product, ageRange: product.ageRange || '', size: product.size.join(', '), color: product.color.join(', '), occasion: product.occasion.join(', '), tags: product.tags.join(', '), description: product.description || '' });
    this.message = '';
  }

  cancel(): void {
    this.editingId = null;
    this.productForm.reset({ id: '', name: '', category: '', subcategory: '', audience: 'women', ageRange: '', price: 0, discount: 0, size: '', color: '', material: '', occasion: '', tags: '', description: '', stock: 0, rating: 4.5, image: '' });
  }

  save(): void {
    if (this.productForm.invalid) { this.productForm.markAllAsTouched(); return; }
    const value = this.productForm.getRawValue();
    const product: ProductCatalogItem = {
      ...value,
      audience: value.audience as ProductAudience,
      ageRange: (value.ageRange || null) as KidsAgeRange | null,
      size: this.split(value.size), color: this.split(value.color), occasion: this.split(value.occasion), tags: this.split(value.tags)
    };
    const request = this.editingId ? this.productApi.updateProduct(this.editingId, product) : this.productApi.createProduct(product);
    request.subscribe({
      next: () => { this.message = this.editingId ? 'Product updated.' : 'Product added.'; this.cancel(); this.loadProducts(); },
      error: (response) => this.error = response.error?.message || 'Unable to save product.'
    });
  }

  remove(product: ProductCatalogItem): void {
    if (!confirm(`Delete ${product.name}?`)) return;
    this.productApi.deleteProduct(product.id).subscribe({ next: () => { this.message = 'Product deleted.'; this.loadProducts(); }, error: (response) => this.error = response.error?.message || 'Unable to delete product.' });
  }

  generateDescription(): void {
    const value = this.productForm.getRawValue();
    if (!value.name.trim() || !value.category.trim() || !value.material.trim()) {
      this.descriptionError = 'Add the product name, category, and material first.';
      return;
    }
    this.descriptionError = '';
    this.isGeneratingDescription = true;
    this.productApi.generateProductDescription({ name: value.name, category: value.category, material: value.material, color: this.split(value.color), occasion: this.split(value.occasion), tags: this.split(value.tags) }).subscribe({
      next: ({ description }) => { this.productForm.controls.description.setValue(description); this.isGeneratingDescription = false; },
      error: (response) => { this.descriptionError = response.error?.message || 'Unable to generate a description.'; this.isGeneratingDescription = false; }
    });
  }

  private split(value: string): string[] { return value.split(',').map((item) => item.trim()).filter(Boolean); }
}
