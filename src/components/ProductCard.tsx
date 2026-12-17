import { motion, useReducedMotion } from 'motion/react';
import { Check, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { formatCurrency } from '../utils/whatsapp';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { setSelectedProduct, addToCart } = useStore();
  const shouldReduceMotion = useReducedMotion();
  const [justAdded, setJustAdded] = useState(false);

  const defaultDecant = useMemo(
    () =>
      product.decant_sizes && product.decant_sizes.length > 0
        ? product.decant_sizes[0]
        : { size: '5ml', price: product.price, offer_price: product.offer_price },
    [product]
  );

  const activePrice =
    product.product_type === 'decant' ? defaultDecant.price : product.price;

  const activeOfferPrice =
    product.product_type === 'decant'
      ? defaultDecant.offer_price ?? null
      : product.offer_price ?? null;

  const hasOffer =
    product.product_type === 'combo'
      ? Boolean(
          product.original_combined_price &&
            product.original_combined_price > (activeOfferPrice ?? activePrice)
        )
      : Boolean(activeOfferPrice && activeOfferPrice < activePrice);

  const displayPrice =
    product.product_type === 'combo'
      ? activeOfferPrice ?? activePrice
      : hasOffer && activeOfferPrice
      ? activeOfferPrice
      : activePrice;

  const compareAtPrice =
    product.product_type === 'combo'
      ? product.original_combined_price ?? null
      : hasOffer
      ? activePrice
      : null;

  const savingsAmount =
    compareAtPrice && compareAtPrice > displayPrice
      ? compareAtPrice - displayPrice
      : null;

  const defaultSelectedSize =
    product.product_type === 'decant'
      ? defaultDecant.size
      : product.product_type === 'full_bottle'
      ? product.bottle_size
      : product.total_quantity;

  const handleAddToCart = () => {
    if (!product.in_stock) return;
    addToCart({
      product,
      selectedSize: defaultSelectedSize,
      unitPrice: displayPrice,
      openDrawer: true,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#111111]/40"
    >
      {/* Product Image */}
      <button
        type="button"
        onClick={() => setSelectedProduct(product)}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden bg-[#F2F0EB] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
      >
        <ResilientImage
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </button>

      {/* Minimal Card Body */}
      <div className="flex-1 flex flex-col p-3 sm:p-4">
        {/* Stock Status */}
        <p
          className={`text-[11px] font-medium tracking-wide ${
            product.in_stock ? 'text-[#111111]/70' : 'text-[#737373]'
          }`}
        >
          {product.in_stock ? 'In Stock' : 'Out of Stock'}
        </p>

        {/* Perfume Name */}
        <button
          type="button"
          onClick={() => setSelectedProduct(product)}
          className="mt-1 text-left focus-visible:outline-none"
        >
          <h3 className="font-display font-semibold text-sm sm:text-base text-[#111111] leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {product.name}
          </h3>
        </button>

        {/* Pricing: Current Price, Offer/Original Price & Save Rs */}
        <div className="mt-2.5 flex flex-col gap-0.5 tabular-nums">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm sm:text-base font-semibold text-[#111111]">
              {formatCurrency(displayPrice)}
            </span>
            {compareAtPrice && compareAtPrice > displayPrice && (
              <span className="text-xs text-[#737373] line-through">
                {formatCurrency(compareAtPrice)}
              </span>
            )}
          </div>

          {savingsAmount ? (
            <span className="text-[11px] font-medium text-[#8C6B43]">
              Save {formatCurrency(savingsAmount)}
            </span>
          ) : null}
        </div>

        {/* Add to Cart Button */}
        <div className="mt-auto pt-3">
          <button
            type="button"
            disabled={!product.in_stock}
            onClick={handleAddToCart}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-2.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
              !product.in_stock
                ? 'bg-[#F2F0EB] text-[#737373] cursor-not-allowed'
                : justAdded
                ? 'bg-[#8C6B43] text-[#FFFFFF]'
                : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2B2B2B] active:scale-[0.99]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>{product.in_stock ? 'Add to Cart' : 'Out of Stock'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
