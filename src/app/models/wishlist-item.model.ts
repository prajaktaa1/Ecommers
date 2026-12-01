export interface WishlistItem {
  id: string;
  category: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  image: string;
  imageAlt: string;
  stock?: number;
}
