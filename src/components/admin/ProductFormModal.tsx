import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { BOUTIQUE_IMAGES } from '../../data/seedCatalog';
import type { DecantSizeOption, Product, ProductCategory, ProductFormat } from '../../types';
import { ResilientImage } from '../ResilientImage';

interface ProductFormModalProps {
  initialProduct?: Product | null;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'> & { id?: string }) => Promise<void>;
  onUploadImage: (file: File) => Promise<string>;
}

const PRESET_GALLERY = [
  { label: 'Signature Amber', url: BOUTIQUE_IMAGES.hero },
  { label: 'Decant Trio', url: BOUTIQUE_IMAGES.decants },
  { label: 'Men Smoked Glass', url: BOUTIQUE_IMAGES.men },
  { label: 'Women Cut Crystal', url: BOUTIQUE_IMAGES.women },
  { label: 'Unisex Apothecary', url: BOUTIQUE_IMAGES.unisex },
  { label: 'Combo Gift Box', url: BOUTIQUE_IMAGES.combo },
];

export function ProductFormModal({
  initialProduct,
  onClose,
  onSave,
  onUploadImage,
}: ProductFormModalProps) {
  const [name, setName] = useState(initialProduct?.name ?? '');
  const [brand, setBrand] = useState(initialProduct?.brand ?? '');
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [notes, setNotes] = useState(initialProduct?.notes ?? '');
  const [productType, setProductType] = useState<ProductFormat>(
    initialProduct?.product_type ?? 'decant'
  );
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? 'Unisex'
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.image_url ?? BOUTIQUE_IMAGES.decants
  );
  const [bottleSize, setBottleSize] = useState(initialProduct?.bottle_size ?? '100ml');
  const [price, setPrice] = useState(String(initialProduct?.price ?? 4800));
  const [offerPrice, setOfferPrice] = useState(
    initialProduct?.offer_price ? String(initialProduct.offer_price) : ''
  );
  const [offerLabel, setOfferLabel] = useState(initialProduct?.offer_label ?? '');

  const [decantSizes, setDecantSizes] = useState<DecantSizeOption[]>(
    initialProduct?.decant_sizes && initialProduct.decant_sizes.length > 0
      ? initialProduct.decant_sizes
      : [
          { size: '5ml', price: 4800, offer_price: null },
          { size: '8ml', price: 7200, offer_price: null },
          { size: '10ml', price: 8900, offer_price: null },
        ]
  );

  const [includedItemsText, setIncludedItemsText] = useState(
    (initialProduct?.included_items ?? []).join('\n')
  );
  const [totalQuantity, setTotalQuantity] = useState(
    initialProduct?.total_quantity ?? '3 × 10ml (30ml Total)'
  );
  const [originalCombinedPrice, setOriginalCombinedPrice] = useState(
    initialProduct?.original_combined_price ? String(initialProduct.original_combined_price) : ''
  );

  const [inStock, setInStock] = useState(initialProduct?.in_stock ?? true);
  const [isFeatured, setIsFeatured] = useState(initialProduct?.is_featured ?? false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const url = await onUploadImage(file);
      setImageUrl(url);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddDecantSize = () => {
    setDecantSizes((prev) => [...prev, { size: '15ml', price: 12500, offer_price: null }]);
  };

  const handleRemoveDecantSize = (index: number) => {
    if (decantSizes.length <= 1) return;
    setDecantSizes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !brand.trim()) {
      setFormError('Perfume name and brand are required.');
      return;
    }

    const parsedBasePrice =
      productType === 'decant'
        ? Number(decantSizes[0]?.price || price || 0)
        : Number(price || 0);

    if (Number.isNaN(parsedBasePrice) || parsedBasePrice <= 0) {
      setFormError('Please provide a valid positive price.');
      return;
    }

    const parsedOffer = offerPrice.trim() ? Number(offerPrice) : null;
    const parsedOriginalCombined = originalCombinedPrice.trim()
      ? Number(originalCombinedPrice)
      : null;

    const payload: Omit<Product, 'id'> & { id?: string } = {
      id: initialProduct?.id,
      name: name.trim(),
      brand: brand.trim(),
      description: description.trim(),
      notes: notes.trim() || undefined,
      product_type: productType,
      category: productType === 'combo' ? 'Combo Packs' : category,
      image_url: imageUrl.trim() || BOUTIQUE_IMAGES.hero,
      bottle_size: productType === 'full_bottle' ? bottleSize.trim() || '100ml' : undefined,
      price: parsedBasePrice,
      offer_price:
        productType === 'decant'
          ? decantSizes[0]?.offer_price ?? null
          : parsedOffer && parsedOffer > 0
          ? parsedOffer
          : null,
      offer_label: offerLabel.trim() || null,
      decant_sizes:
        productType === 'decant'
          ? decantSizes.map((s) => ({
              size: s.size.trim() || '5ml',
              price: Number(s.price) || 0,
              offer_price:
                s.offer_price && Number(s.offer_price) > 0 ? Number(s.offer_price) : null,
            }))
          : undefined,
      included_items:
        productType === 'combo'
          ? includedItemsText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
          : undefined,
      total_quantity: productType === 'combo' ? totalQuantity.trim() : undefined,
      original_combined_price:
        productType === 'combo' && parsedOriginalCombined && parsedOriginalCombined > 0
          ? parsedOriginalCombined
          : null,
      in_stock: inStock,
      is_featured: isFeatured,
      created_at: initialProduct?.created_at,
    };

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-product-modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between bg-[#FAF9F6]">
          <h2 id="admin-product-modal-title" className="font-display font-semibold text-xl sm:text-2xl text-[#111111]">
            {initialProduct ? `Edit: ${initialProduct.name}` : 'Add New Fragrance'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F2F0EB]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {formError && (
            <div className="p-3.5 rounded-lg bg-[#111111] text-[#FFFFFF] text-xs">
              {formError}
            </div>
          )}

          {/* Product Format & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Product Format
              </label>
              <select
                value={productType}
                onChange={(e) => {
                  const nextType = e.target.value as ProductFormat;
                  setProductType(nextType);
                  if (nextType === 'combo') setCategory('Combo Packs');
                  else if (category === 'Combo Packs') setCategory('Unisex');
                }}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
              >
                <option value="decant">Perfume Decant</option>
                <option value="full_bottle">Full Bottle</option>
                <option value="combo">Combo Pack</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Category
              </label>
              <select
                value={productType === 'combo' ? 'Combo Packs' : category}
                disabled={productType === 'combo'}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111] disabled:opacity-60"
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
                <option value="Combo Packs">Combo Packs</option>
              </select>
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Perfume Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Oud Velours Extrait"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Brand / House *
              </label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g., Maison Ambre"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
              Olfactory Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Saffron · Smoked Oud · Madagascar Vanilla"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the character, mood, and wear of this fragrance..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111]"
            />
          </div>

          {/* Image Upload + URL + Gallery Picker */}
          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] space-y-3">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="w-28 h-20 rounded-lg overflow-hidden border border-[#E5E2DC] shrink-0 bg-[#FFFFFF]">
                <ResilientImage src={imageUrl} alt={name || 'Preview'} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 w-full space-y-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252]">
                  Product Image URL or Upload
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or /src/assets/..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs text-[#111111]"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111111] text-[#FFFFFF] text-xs font-medium cursor-pointer hover:bg-[#2B2B2B] whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] text-[#525252] mr-1 self-center">Boutique Presets:</span>
              {PRESET_GALLERY.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-2.5 py-1 text-[11px] rounded border transition-colors ${
                    imageUrl === preset.url
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111]/80 border-[#E5E2DC] hover:border-[#111111]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Format-Specific Pricing */}
          {productType === 'decant' && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.14em] text-[#111111] font-medium">
                  Decant Sizes & Pricing (Rs)
                </p>
                <button
                  type="button"
                  onClick={handleAddDecantSize}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] hover:opacity-70"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Size</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {decantSizes.map((opt, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                      <input
                        type="text"
                        value={opt.size}
                        onChange={(e) => {
                          const next = [...decantSizes];
                          next[idx] = { ...next[idx], size: e.target.value };
                          setDecantSizes(next);
                        }}
                        placeholder="5ml"
                        className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={opt.price}
                        onChange={(e) => {
                          const next = [...decantSizes];
                          next[idx] = { ...next[idx], price: Number(e.target.value) };
                          setDecantSizes(next);
                        }}
                        placeholder="Price (Rs)"
                        className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={opt.offer_price ?? ''}
                        onChange={(e) => {
                          const next = [...decantSizes];
                          next[idx] = {
                            ...next[idx],
                            offer_price: e.target.value ? Number(e.target.value) : null,
                          };
                          setDecantSizes(next);
                        }}
                        placeholder="Offer Rs (opt)"
                        className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveDecantSize(idx)}
                        disabled={decantSizes.length <= 1}
                        aria-label="Remove size"
                        className="p-1.5 text-[#737373] hover:text-[#111111] disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {productType === 'full_bottle' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC]">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Bottle Size
                </label>
                <input
                  type="text"
                  value={bottleSize}
                  onChange={(e) => setBottleSize(e.target.value)}
                  placeholder="100ml"
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Regular Price (Rs) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Offer Price (Rs, Optional)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="Leave blank if none"
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm tabular-nums"
                />
              </div>
            </div>
          )}

          {productType === 'combo' && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Total Quantity
                  </label>
                  <input
                    type="text"
                    value={totalQuantity}
                    onChange={(e) => setTotalQuantity(e.target.value)}
                    placeholder="3 × 10ml (30ml Total)"
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Original Combined Price (Rs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={originalCombinedPrice}
                    onChange={(e) => setOriginalCombinedPrice(e.target.value)}
                    placeholder="e.g., 29500"
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                    Special Combo Price (Rs) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                  Included Perfumes (one per line)
                </label>
                <textarea
                  rows={3}
                  value={includedItemsText}
                  onChange={(e) => setIncludedItemsText(e.target.value)}
                  placeholder={'Oud Velours Extrait (10ml)\nRose de Minuit (10ml)\nCedre Nocturne (10ml)'}
                  className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-sm"
                />
              </div>
            </div>
          )}

          {/* Offer Label & Status Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-1.5">
                Offer Label (Optional)
              </label>
              <input
                type="text"
                value={offerLabel}
                onChange={(e) => setOfferLabel(e.target.value)}
                placeholder="e.g., Seasonal Privilege"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-5 cursor-pointer text-sm text-[#111111]">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="w-4 h-4 accent-[#111111]"
              />
              <span>In Stock & Available</span>
            </label>

            <label className="flex items-center gap-2.5 pt-5 cursor-pointer text-sm text-[#111111]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#111111]"
              />
              <span>Mark as Featured</span>
            </label>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#E5E2DC] text-xs font-medium text-[#111111] hover:bg-[#FAF9F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#2B2B2B] disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialProduct ? 'Update Fragrance' : 'Create Fragrance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
