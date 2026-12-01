export type ProductAudience = 'women' | 'girls' | 'baby-toddler' | 'beauty';

export type KidsAgeRange =
  | '0-1'
  | '1-2'
  | '2-3'
  | '3-4'
  | '3-6'
  | '4-5'
  | '5-6'
  | '6-7'
  | '7-8'
  | '8-9'
  | '9-10';

export interface ProductCatalogItem {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  audience: ProductAudience;
  ageRange: KidsAgeRange | null;
  price: number;
  discount: number;
  size: string[];
  color: string[];
  material: string;
  description?: string;
  occasion: string[];
  tags: string[];
  stock: number;
  rating: number;
  image: string;
  images?: string[];
}
