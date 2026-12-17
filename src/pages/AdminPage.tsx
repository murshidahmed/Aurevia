import {
  Check,
  Database,
  Edit3,
  ExternalLink,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Tag,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import type { Product, StoreSettings } from '../types';
import { formatCurrency, formatProductTypeLabel } from '../utils/whatsapp';

type AdminTab = 'products' | 'offers' | 'settings' | 'setup';

export function AdminPage() {
  const {
    products,
    settings,
    isSupabaseLive,
    isAdminAuthenticated,
    adminEmail,
    saveProduct,
    removeProduct,
    saveSettings,
    uploadImage,
    signInAdmin,
    signOutAdmin,
    resetDemoCatalog,
  } = useStore();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'decant' | 'full_bottle' | 'combo'>('all');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [offerDrafts, setOfferDrafts] = useState<Record<string, string>>({});
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInAdmin(loginEmail, loginPassword);
      setSettingsForm(settings);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (formatFilter !== 'all' && p.product_type !== formatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchTerm, formatFilter]);

  const stats = useMemo(() => {
    const decants = products.filter((p) => p.product_type === 'decant').length;
    const bottles = products.filter((p) => p.product_type === 'full_bottle').length;
    const combos = products.filter((p) => p.product_type === 'combo').length;
    const offers = products.filter(
      (p) =>
        Boolean(p.offer_price && p.offer_price < p.price) ||
        Boolean(p.decant_sizes?.some((s) => s.offer_price && s.offer_price < s.price)) ||
        Boolean(
          p.product_type === 'combo' &&
            p.original_combined_price &&
            p.original_combined_price > p.price
        )
    ).length;
    return { total: products.length, decants, bottles, combos, offers };
  }, [products]);

  const handleToggleStock = async (product: Product) => {
    await saveProduct({ ...product, in_stock: !product.in_stock });
    notify(`${product.name} marked ${!product.in_stock ? 'In Stock' : 'Out of Stock'}.`);
  };

  const handleToggleFeatured = async (product: Product) => {
    await saveProduct({ ...product, is_featured: !product.is_featured });
    notify(`${product.name} ${!product.is_featured ? 'featured' : 'removed from featured'}.`);
  };

  const handleApplyOffer = async (product: Product) => {
    const raw = offerDrafts[product.id];
    const parsed = Number(raw);
    if (!raw || Number.isNaN(parsed) || parsed <= 0 || parsed >= product.price) {
      notify('Enter an offer price lower than the regular price.');
      return;
    }

    if (product.product_type === 'decant' && product.decant_sizes?.length) {
      const updatedSizes = product.decant_sizes.map((s, idx) =>
        idx === 0 ? { ...s, offer_price: parsed } : s
      );
      await saveProduct({
        ...product,
        offer_price: parsed,
        offer_label: product.offer_label || 'Special Offer',
        decant_sizes: updatedSizes,
      });
    } else {
      await saveProduct({
        ...product,
        offer_price: parsed,
        offer_label: product.offer_label || 'Special Offer',
      });
    }
    notify(`Offer applied to ${product.name}.`);
  };

  const handleRemoveOffer = async (product: Product) => {
    const clearedDecants = product.decant_sizes?.map((s) => ({ ...s, offer_price: null }));
    await saveProduct({
      ...product,
      offer_price: null,
      offer_label: null,
      decant_sizes: clearedDecants,
    });
    setOfferDrafts((prev) => {
      const copy = { ...prev };
      delete copy[product.id];
      return copy;
    });
    notify(`Offer removed from ${product.name}.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsSaved(false);
    try {
      await saveSettings(settingsForm);
      setSettingsSaved(true);
      notify('Store settings updated.');
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[78vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
            AUREVIA Owner Studio
          </p>
          <h1 className="mt-2 font-display font-semibold text-3xl text-[#111111]">Admin Sign In</h1>
          <p className="mt-2 text-sm text-[#525252]">
            {isSupabaseLive
              ? 'Sign in with your authenticated Supabase administrator credentials.'
              : 'Supabase environment keys are not configured yet. Sign in to use Local Preview Studio Mode (changes persist in your browser).'}
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-[#111111] text-[#FFFFFF] text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@aureviaparfums.com"
                className="w-full px-4 py-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors disabled:opacity-60"
            >
              {authLoading ? 'Signing In...' : 'Enter Owner Studio'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E5E2DC] flex items-center justify-between text-xs text-[#525252]">
            <span>{isSupabaseLive ? 'Supabase Auth Active' : 'Local Preview Mode'}</span>
            <Link to="/" className="underline underline-offset-4 hover:text-[#111111]">
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5E2DC]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
            <span className="uppercase tracking-[0.16em] font-medium text-[#111111]">
              AUREVIA Owner Studio
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isSupabaseLive ? 'Connected to Supabase' : 'Local Preview Mode (Browser Storage)'}
            </span>
          </div>
          <h1 className="mt-1 font-display font-semibold text-2xl sm:text-3xl text-[#111111]">
            Catalogue & Store Management
          </h1>
          {adminEmail && <p className="mt-1 text-xs text-[#525252]">Signed in as {adminEmail}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E2DC] bg-[#FFFFFF] text-xs font-medium text-[#111111] hover:border-[#111111]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </Link>

          <button
            type="button"
            onClick={() => setCreatingNew(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-medium hover:bg-[#2B2B2B]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Fragrance</span>
          </button>

          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E2DC] text-xs font-medium text-[#525252] hover:text-[#111111]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-[#111111] text-[#FFFFFF] text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-[#FFFFFF] shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        {[
          { label: 'Total Catalogue', value: stats.total },
          { label: 'Perfume Decants', value: stats.decants },
          { label: 'Full Bottles', value: stats.bottles },
          { label: 'Combo Packs', value: stats.combos },
          { label: 'Active Offers', value: stats.offers },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl px-4 py-3.5"
          >
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">{stat.label}</p>
            <p className="mt-1 font-display font-semibold text-2xl text-[#111111] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E5E2DC]">
        {[
          { id: 'products' as AdminTab, label: 'Products', icon: Package },
          { id: 'offers' as AdminTab, label: 'Special Offers', icon: Tag },
          { id: 'settings' as AdminTab, label: 'Store Settings', icon: Settings },
          { id: 'setup' as AdminTab, label: 'Database & Setup', icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'settings') setSettingsForm(settings);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#525252] border border-[#E5E2DC] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#525252] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products by name, brand, or category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFFFFF] border border-[#E5E2DC] text-sm text-[#111111]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'decant', label: 'Decants' },
                  { id: 'full_bottle', label: 'Full Bottles' },
                  { id: 'combo', label: 'Combo Packs' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormatFilter(f.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 ${
                    formatFilter === f.id
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#525252] border-[#E5E2DC]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F2F0EB] border border-[#E5E2DC] shrink-0">
                    <ResilientImage
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252] truncate">
                      {product.brand} · {product.category} ·{' '}
                      {formatProductTypeLabel(product.product_type)}
                    </p>
                    <h3 className="font-display font-semibold text-base text-[#111111] truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#525252] tabular-nums">
                      {product.product_type === 'decant' && product.decant_sizes?.length
                        ? product.decant_sizes
                            .map((s) => `${s.size}: ${formatCurrency(s.offer_price ?? s.price)}`)
                            .join(' · ')
                        : `${formatCurrency(product.offer_price ?? product.price)}${
                            product.offer_price && product.offer_price < product.price
                              ? ` (was ${formatCurrency(product.price)})`
                              : ''
                          }`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleStock(product)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      product.in_stock
                        ? 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC]'
                        : 'bg-[#F2F0EB] text-[#737373] border-[#E5E2DC]'
                    }`}
                  >
                    {product.in_stock ? 'In Stock' : 'Out of Stock'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleToggleFeatured(product)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      product.is_featured
                        ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                        : 'bg-[#FFFFFF] text-[#525252] border-[#E5E2DC]'
                    }`}
                  >
                    {product.is_featured ? 'Featured' : 'Not Featured'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingProduct(product)}
                    aria-label={`Edit ${product.name}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E5E2DC] text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === product.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await removeProduct(product.id);
                          setConfirmDeleteId(null);
                          notify(`${product.name} deleted.`);
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-medium"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs text-[#525252]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      aria-label={`Delete ${product.name}`}
                      className="p-2 rounded-full border border-[#E5E2DC] text-[#525252] hover:text-[#111111] hover:border-[#111111]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SPECIAL OFFERS */}
      {activeTab === 'offers' && (
        <div className="mt-6 space-y-4">
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl p-5">
            <h2 className="font-display font-semibold text-xl text-[#111111]">
              Manage Promotional Offers
            </h2>
            <p className="mt-1 text-sm text-[#525252]">
              Set or remove discounted offer prices across Decants, Full Bottles, and Combo Packs.
            </p>
          </div>

          <div className="space-y-3">
            {products.map((product) => {
              const hasOffer =
                Boolean(product.offer_price && product.offer_price < product.price) ||
                Boolean(product.decant_sizes?.some((s) => s.offer_price && s.offer_price < s.price)) ||
                Boolean(
                  product.product_type === 'combo' &&
                    product.original_combined_price &&
                    product.original_combined_price > product.price
                );

              return (
                <div
                  key={product.id}
                  className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">
                      {product.brand} · {formatProductTypeLabel(product.product_type)}
                    </p>
                    <h3 className="font-display font-semibold text-lg text-[#111111]">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#525252] tabular-nums">
                      Base price: {formatCurrency(product.price)}
                      {product.offer_price && product.offer_price < product.price
                        ? ` · Active offer: ${formatCurrency(product.offer_price)}`
                        : ''}
                      {product.product_type === 'combo' && product.original_combined_price
                        ? ` · Bundle compare-at: ${formatCurrency(product.original_combined_price)}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      step="any"
                      placeholder="New offer (Rs)"
                      value={offerDrafts[product.id] ?? ''}
                      onChange={(e) =>
                        setOfferDrafts((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      className="w-36 px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => void handleApplyOffer(product)}
                      className="px-4 py-2 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-medium hover:bg-[#2B2B2B]"
                    >
                      Apply Offer
                    </button>
                    {hasOffer && (
                      <button
                        type="button"
                        onClick={() => void handleRemoveOffer(product)}
                        className="px-3.5 py-2 rounded-full border border-[#E5E2DC] text-xs text-[#111111] hover:border-[#111111]"
                      >
                        Remove Offer
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: STORE SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 max-w-3xl bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="font-display font-semibold text-2xl text-[#111111]">
              Storefront & Concierge Settings
            </h2>
            <p className="mt-1 text-sm text-[#525252]">
              Changes immediately update your WhatsApp enquiry links, announcement bar, and footer.
            </p>
          </div>

          {settingsError && (
            <div className="p-3 rounded-lg bg-[#111111] text-[#FFFFFF] text-xs">{settingsError}</div>
          )}

          {settingsSaved && (
            <div className="p-3 rounded-lg bg-[#F2F0EB] text-[#111111] text-xs font-medium">
              Settings saved successfully.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={settingsForm.whatsapp_number}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })
                }
                placeholder="e.g., 94771234567"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={settingsForm.contact_email ?? ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, contact_email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2.5 text-sm text-[#111111] mb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.announcement_enabled}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcement_enabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#111111]"
              />
              <span>Show Top Announcement Bar</span>
            </label>
            <input
              type="text"
              value={settingsForm.announcement_text}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, announcement_text: e.target.value })
              }
              placeholder="Announcement bar message..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
              Promotional Subtitle (Catalogue Section)
            </label>
            <input
              type="text"
              value={settingsForm.promotional_message}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, promotional_message: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
              Studio Location / Hours
            </label>
            <input
              type="text"
              value={settingsForm.store_location ?? ''}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, store_location: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Instagram URL (Optional)
              </label>
              <input
                type="url"
                value={settingsForm.instagram_url ?? ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                }
                placeholder="https://instagram.com/..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Facebook URL (Optional)
              </label>
              <input
                type="url"
                value={settingsForm.facebook_url ?? ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, facebook_url: e.target.value })
                }
                placeholder="https://facebook.com/..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-7 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B]"
          >
            Save Store Settings
          </button>
        </form>
      )}

      {/* TAB 4: DATABASE & SETUP */}
      {activeTab === 'setup' && (
        <div className="mt-6 max-w-3xl bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display font-semibold text-2xl text-[#111111]">
            Supabase Integration Status
          </h2>
          <p className="text-sm text-[#525252] leading-relaxed">
            {isSupabaseLive
              ? 'Your application is connected to Supabase via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Product mutations, image uploads, and store settings are persisted to Postgres and Supabase Storage under Row Level Security.'
              : 'Currently running in Local Preview Mode because VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not configured. To enable live multi-device persistence and Supabase Auth, add those variables to your environment and run supabase/migrations/001_aurevia_schema.sql in your Supabase SQL Editor.'}
          </p>

          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] text-xs space-y-1.5 text-[#525252]">
            <p className="font-medium text-[#111111]">Included Migration & Docs:</p>
            <p>· SQL Schema & RLS: supabase/migrations/001_aurevia_schema.sql</p>
            <p>· Environment Template: .env.example</p>
            <p>· Deployment Guide: SETUP.md & README.md</p>
          </div>

          {!isSupabaseLive && (
            <button
              type="button"
              onClick={() => {
                resetDemoCatalog();
                setSettingsForm(settings);
                notify('Local demo catalogue restored to defaults.');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E5E2DC] text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Local Demo Catalogue</span>
            </button>
          )}
        </div>
      )}

      {/* Create / Edit Modal */}
      {(creatingNew || editingProduct) && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => {
            setCreatingNew(false);
            setEditingProduct(null);
          }}
          onUploadImage={uploadImage}
          onSave={async (prod) => {
            await saveProduct(prod);
            notify(editingProduct ? `${prod.name} updated.` : `${prod.name} added to catalogue.`);
          }}
        />
      )}
    </div>
  );
}
