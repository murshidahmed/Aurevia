export type ProductFormat = 'decant' | 'full_bottle' | 'combo';

export type ProductCategory = 'Men' | 'Women' | 'Unisex' | 'Combo Packs';

export interface DecantSizeOption {
  size: string; // e.g., '5ml', '8ml', '10ml'
  price: number;
  offer_price?: number | null;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  description: string;
  notes?: string; // e.g. "Bergamot · Damask Rose · Smoked Amber"
  product_type: ProductFormat;
  category: ProductCategory;
  image_url: string;
  // For full bottles
  bottle_size?: string;
  // Base price (used for full bottles, combos, or starting decant price)
  price: number;
  offer_price?: number | null;
  offer_label?: string | null;
  // For decants
  decant_sizes?: DecantSizeOption[];
  // For combo packs
  included_items?: string[];
  total_quantity?: string;
  original_combined_price?: number | null;
  // Status & discovery
  in_stock: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface StoreSettings {
  id: string;
  whatsapp_number: string;
  announcement_enabled: boolean;
  announcement_text: string;
  promotional_message: string;
  contact_email?: string;
  store_location?: string;
  instagram_url?: string;
  facebook_url?: string;
  updated_at?: string;
}

export interface CategoryMeta {
  id: ProductCategory;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  brand: string;
  product_type: ProductFormat;
  category: ProductCategory;
  image_url: string;
  selectedSize?: string;
  included_items?: string[];
  total_quantity?: string;
  unitPrice: number;
  quantity: number;
}
