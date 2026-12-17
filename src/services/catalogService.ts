import { INITIAL_PRODUCTS, DEFAULT_STORE_SETTINGS } from '../data/seedCatalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product, StoreSettings } from '../types';

const LOCAL_PRODUCTS_KEY = 'aurevia_catalog_products_v2_lkr';
const LOCAL_SETTINGS_KEY = 'aurevia_store_settings_v2_lkr';
const LOCAL_ADMIN_SESSION_KEY = 'aurevia_local_admin_session_v1';

function readLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRODUCTS_KEY);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

function writeLocalProducts(products: Product[]): void {
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readLocalSettings(): StoreSettings {
  try {
    const raw = localStorage.getItem(LOCAL_SETTINGS_KEY);
    if (!raw) return DEFAULT_STORE_SETTINGS;
    return { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

function writeLocalSettings(settings: StoreSettings): void {
  try {
    localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const catalogService = {
  async fetchProducts(): Promise<Product[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data as Product[];
      }
      console.warn('Supabase products fetch failed, falling back to local cache:', error?.message);
    }
    return readLocalProducts();
  },

  async fetchStoreSettings(): Promise<StoreSettings> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();

      if (!error && data) {
        return { ...DEFAULT_STORE_SETTINGS, ...data } as StoreSettings;
      }
      if (error) {
        console.warn('Supabase store_settings fetch failed:', error.message);
      }
    }
    return readLocalSettings();
  },

  async upsertProduct(product: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
    const now = new Date().toISOString();
    const record: Product = {
      ...product,
      id: product.id || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updated_at: now,
      created_at: product.created_at || now,
    };

    if (isSupabaseConfigured && supabase) {
      const payload = { ...record };
      const { data, error } = await supabase
        .from('products')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return data as Product;
    }

    const current = readLocalProducts();
    const exists = current.some((item) => item.id === record.id);
    const updated = exists
      ? current.map((item) => (item.id === record.id ? record : item))
      : [record, ...current];
    writeLocalProducts(updated);
    return record;
  },

  async deleteProduct(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        throw new Error(error.message);
      }
      return;
    }

    const current = readLocalProducts();
    writeLocalProducts(current.filter((item) => item.id !== id));
  },

  async updateStoreSettings(settings: StoreSettings): Promise<StoreSettings> {
    const payload: StoreSettings = {
      ...settings,
      id: 'default',
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('store_settings')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return data as StoreSettings;
    }

    writeLocalSettings(payload);
    return payload;
  },

  async uploadProductImage(file: File): Promise<string> {
    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (error) {
        throw new Error(`Image upload failed: ${error.message}`);
      }

      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
      return data.publicUrl;
    }

    // Local preview mode: convert image to data URL so admin preview persists in localStorage
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Could not read selected image file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  },

  resetLocalDemoCatalog(): { products: Product[]; settings: StoreSettings } {
    writeLocalProducts(INITIAL_PRODUCTS);
    writeLocalSettings(DEFAULT_STORE_SETTINGS);
    return { products: INITIAL_PRODUCTS, settings: DEFAULT_STORE_SETTINGS };
  },

  getLocalAdminSession(): boolean {
    try {
      return localStorage.getItem(LOCAL_ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  },

  setLocalAdminSession(active: boolean): void {
    try {
      if (active) {
        localStorage.setItem(LOCAL_ADMIN_SESSION_KEY, 'true');
      } else {
        localStorage.removeItem(LOCAL_ADMIN_SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },
};
