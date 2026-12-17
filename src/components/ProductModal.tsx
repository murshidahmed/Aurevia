import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ShoppingBag, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatProductTypeLabel } from '../utils/whatsapp';
import { ResilientImage } from './ResilientImage';

export function ProductModal() {
  const { selectedProduct, setSelectedProduct, addToCart } = useStore();
  const shouldReduceMotion = useReducedMotion();
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedSizeIdx(0);
    setJustAdded(false);
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (!selectedProduct) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedProduct, setSelectedProduct]);

  const decantSizes = useMemo(() => {
    if (!selectedProduct) return [];
    return selectedProduct.decant_sizes && selectedProduct.decant_sizes.length > 0
      ? selectedProduct.decant_sizes
      : [{ size: '5ml', price: selectedProduct.price, offer_price: selectedProduct.offer_price }];
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const activeDecant = decantSizes[selectedSizeIdx] ?? decantSizes[0];
  const basePrice =
    selectedProduct.product_type === 'decant' && activeDecant
      ? activeDecant.price
      : selectedProduct.price;
  const offerPrice =
    selectedProduct.product_type === 'decant' && activeDecant
      ? activeDecant.offer_price ?? null
      : selectedProduct.offer_price ?? null;

  const hasOffer =
    selectedProduct.product_type === 'combo'
      ? Boolean(
          selectedProduct.original_combined_price &&
            selectedProduct.original_combined_price > (offerPrice ?? basePrice)
        )
      : Boolean(offerPrice && offerPrice < basePrice);

  const displayPrice =
    selectedProduct.product_type === 'combo'
      ? offerPrice ?? basePrice
      : hasOffer && offerPrice
      ? offerPrice
      : basePrice;

  const compareAtPrice =
    selectedProduct.product_type === 'combo'
      ? selectedProduct.original_combined_price ?? null
      : hasOffer
      ? basePrice
      : null;

  const savingsAmount =
    compareAtPrice && compareAtPrice > displayPrice
      ? compareAtPrice - displayPrice
      : null;

  const selectedSize =
    selectedProduct.product_type === 'decant'
      ? activeDecant?.size
      : selectedProduct.product_type === 'full_bottle'
      ? selectedProduct.bottle_size
      : selectedProduct.total_quantity;

  const handleAddToCart = () => {
    if (!selectedProduct.in_stock) return;
    addToCart({
      product: selectedProduct,
      selectedSize,
      unitPrice: displayPrice,
      openDrawer: true,
    });
    setJustAdded(true);
    setSelectedProduct(null);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 bg-[#111111]/55 backdrop-blur-xs"
        />

        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-3xl bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh]"
        >
          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            aria-label="Close product details"
            className="absolute top-3.5 right-3.5 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-[#FFFFFF]/90 text-[#111111] border border-[#E5E2DC] hover:bg-[#F2F0EB] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="bg-[#F2F0EB] aspect-[4/3] md:aspect-auto md:h-full">
            <ResilientImage
              src={selectedProduct.image_url}
              alt={selectedProduct.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-8 overflow-y-auto flex flex-col">
            <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">
              {selectedProduct.brand} · {selectedProduct.category} ·{' '}
              {formatProductTypeLabel(selectedProduct.product_type)}
            </p>

            <h2
              id="product-modal-title"
              className="mt-2 font-serif font-semibold text-2xl sm:text-3xl text-[#111111] leading-tight"
            >
              {selectedProduct.name}
            </h2>

            {selectedProduct.notes && (
              <p className="mt-2.5 text-xs tracking-wide text-[#525252]">
                Notes: {selectedProduct.notes}
              </p>
            )}

            <p className="mt-4 text-sm text-[#111111]/80 leading-relaxed">
              {selectedProduct.description}
            </p>

            {selectedProduct.product_type === 'decant' && decantSizes.length > 0 && (
              <div className="mt-5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                  Decant Volume
                </p>
                <div className="flex flex-wrap gap-2">
                  {decantSizes.map((opt, idx) => (
                    <button
                      key={opt.size}
                      type="button"
                      onClick={() => setSelectedSizeIdx(idx)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors ${
                        idx === selectedSizeIdx
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#FAF9F6] text-[#111111] border-[#E5E2DC] hover:border-[#111111]'
                      }`}
                    >
                      {opt.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedProduct.product_type === 'full_bottle' && selectedProduct.bottle_size && (
              <p className="mt-5 text-xs uppercase tracking-[0.14em] text-[#525252]">
                Presentation: {selectedProduct.bottle_size} Original Bottle
              </p>
            )}

            {selectedProduct.product_type === 'combo' && (
              <div className="mt-5 pt-4 border-t border-[#E5E2DC]">
                <p className="text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                  Set Contents {selectedProduct.total_quantity ? `(${selectedProduct.total_quantity})` : ''}
                </p>
                <ul className="space-y-1.5 text-sm text-[#111111]/85">
                  {(selectedProduct.included_items ?? []).map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-auto pt-6 border-t border-[#E5E2DC]">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <div className="flex flex-col gap-0.5 tabular-nums">
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-semibold text-[#111111]">
                      {formatCurrency(displayPrice)}
                    </span>
                    {compareAtPrice && compareAtPrice > displayPrice && (
                      <span className="text-sm text-[#737373] line-through">
                        {formatCurrency(compareAtPrice)}
                      </span>
                    )}
                  </div>
                  {savingsAmount && (
                    <span className="text-xs font-medium text-[#8C6B43]">
                      Save {formatCurrency(savingsAmount)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-[#111111]/75">
                  {selectedProduct.in_stock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <button
                type="button"
                disabled={!selectedProduct.in_stock}
                onClick={handleAddToCart}
                className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-medium rounded-full transition-colors ${
                  selectedProduct.in_stock
                    ? 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2B2B2B]'
                    : 'bg-[#F2F0EB] text-[#737373] cursor-not-allowed'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>{selectedProduct.in_stock ? 'Add to Cart' : 'Out of Stock'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
