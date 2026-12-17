import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STORE_SETTINGS, INITIAL_PRODUCTS } from '../data/seedCatalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { catalogService } from '../services/catalogService';
import type { CartItem, Product, StoreSettings } from '../types';

const LOCAL_CART_KEY = 'aurevia_shopping_cart_v2_lkr';

function readLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCart(items: CartItem[]): void {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

interface AddToCartInput {
  product: Product;
  selectedSize?: string;
  unitPrice: number;
  openDrawer?: boolean;
}

interface StoreContextValue {
  products: Product[];
  settings: StoreSettings;
  loading: boolean;
  error: string | null;
  isSupabaseLive: boolean;
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  // Cart state & handlers
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (input: AddToCartInput) => void;
  updateCartQuantity: (cartKey: string, nextQuantity: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  // Store mutations
  refreshStore: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'id'> & { id?: string }) => Promise<Product>;
  removeProduct: (id: string) => Promise<void>;
  saveSettings: (nextSettings: StoreSettings) => Promise<StoreSettings>;
  uploadImage: (file: File) => Promise<string>;
  signInAdmin: (email: string, password: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  resetDemoCatalog: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => readLocalCart());
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  useEffect(() => {
    writeLocalCart(cartItems);
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const addToCart = useCallback(
    ({ product, selectedSize, unitPrice, openDrawer = true }: AddToCartInput) => {
      const sizeLabel =
        selectedSize ||
        (product.product_type === 'full_bottle'
          ? product.bottle_size
          : product.product_type === 'combo'
          ? product.total_quantity
          : undefined);

      const cartKey = `${product.id}::${sizeLabel || 'default'}`;

      setCartItems((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey
              ? { ...item, unitPrice, quantity: item.quantity + 1 }
              : item
          );
        }
        const nextItem: CartItem = {
          cartKey,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          product_type: product.product_type,
          category: product.category,
          image_url: product.image_url,
          selectedSize: sizeLabel,
          included_items: product.included_items,
          total_quantity: product.total_quantity,
          unitPrice,
          quantity: 1,
        };
        return [...prev, nextItem];
      });

      if (openDrawer) {
        setCartOpen(true);
      }
    },
    []
  );

  const updateCartQuantity = useCallback((cartKey: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQuantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedProducts, fetchedSettings] = await Promise.all([
        catalogService.fetchProducts(),
        catalogService.fetchStoreSettings(),
      ]);
      setProducts(fetchedProducts);
      setSettings(fetchedSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load fragrance catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.getSession().then(({ data }) => {
        setIsAdminAuthenticated(Boolean(data.session));
        setAdminEmail(data.session?.user?.email ?? null);
      });

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        setIsAdminAuthenticated(Boolean(session));
        setAdminEmail(session?.user?.email ?? null);
      });

      return () => {
        listener.subscription.unsubscribe();
      };
    } else {
      const hasLocalSession = catalogService.getLocalAdminSession();
      setIsAdminAuthenticated(hasLocalSession);
      setAdminEmail(hasLocalSession ? 'studio-preview@aurevia.local' : null);
    }
  }, []);

  const saveProduct = useCallback(async (product: Omit<Product, 'id'> & { id?: string }) => {
    const saved = await catalogService.upsertProduct(product);
    setProducts((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      return exists ? prev.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...prev];
    });
    return saved;
  }, []);

  const removeProduct = useCallback(async (id: string) => {
    await catalogService.deleteProduct(id);
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const saveSettings = useCallback(async (nextSettings: StoreSettings) => {
    const saved = await catalogService.updateStoreSettings(nextSettings);
    setSettings(saved);
    return saved;
  }, []);

  const uploadImage = useCallback(async (file: File) => {
    return catalogService.uploadProductImage(file);
  }, []);

  const signInAdmin = useCallback(async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        throw new Error(authError.message);
      }
      setIsAdminAuthenticated(Boolean(data.session));
      setAdminEmail(data.user?.email ?? email);
      return;
    }

    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter your studio email and passphrase.');
    }
    catalogService.setLocalAdminSession(true);
    setIsAdminAuthenticated(true);
    setAdminEmail(email.trim());
  }, []);

  const signOutAdmin = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    catalogService.setLocalAdminSession(false);
    setIsAdminAuthenticated(false);
    setAdminEmail(null);
  }, []);

  const resetDemoCatalog = useCallback(() => {
    const { products: nextProducts, settings: nextSettings } =
      catalogService.resetLocalDemoCatalog();
    setProducts(nextProducts);
    setSettings(nextSettings);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        settings,
        loading,
        error,
        isSupabaseLive: isSupabaseConfigured,
        isAdminAuthenticated,
        adminEmail,
        selectedProduct,
        setSelectedProduct,
        cartItems,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        refreshStore,
        saveProduct,
        removeProduct,
        saveSettings,
        uploadImage,
        signInAdmin,
        signOutAdmin,
        resetDemoCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
