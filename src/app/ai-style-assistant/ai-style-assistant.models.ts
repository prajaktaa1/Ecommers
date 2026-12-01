import type { ProductCardItem } from '../product-card/product-card.component';

export interface StyleFeature {
  title: string;
  description: string;
}

export type AssistantAudience = 'women' | 'baby';

export interface AssistantCatalogProduct extends ProductCardItem {
  id: string;
  reason: string;
}

export interface AssistantAlternative {
  title: string;
  reason: string;
  products: AssistantCatalogProduct[];
  totalPrice: number;
}

export interface AssistantLookGroup {
  title: string;
  products: AssistantCatalogProduct[];
}

export interface AssistantRecommendation {
  provider?: string;
  aiUnavailable?: boolean;
  prompt: string;
  title: string;
  reason: string;
  budget: number | null;
  totalPrice: number;
  budgetRemaining: number | null;
  budgetExceeded: boolean | null;
  notice: string;
  recommendedProducts: AssistantCatalogProduct[];
  alternatives: AssistantAlternative[];
  completeTheLook: AssistantCatalogProduct[];
  completeTheLookGroups: AssistantLookGroup[];
}

