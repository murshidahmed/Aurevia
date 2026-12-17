import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { CATEGORIES_META } from '../data/seedCatalog';

export function CollectionsPage() {
  const { products } = useStore();
  const shouldReduceMotion = useReducedMotion();

  const specialOffers = products.filter((p) => {
    const baseOffer = Boolean(p.offer_price && p.offer_price < p.price);
    const decantOffer = Boolean(
      p.decant_sizes?.some((s) => s.offer_price && s.offer_price < s.price)
    );
    const comboSavings = Boolean(
      p.product_type === 'combo' &&
        p.original_combined_price &&
        p.original_combined_price > (p.offer_price ?? p.price)
    );
    return baseOffer || decantOffer || comboSavings;
  });

  const featuredProducts = products.filter((p) => p.is_featured);

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="py-10 sm:py-14 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14"
    >
      {/* Editorial Intro */}
      <div className="pb-8 border-b border-[#E5E2DC] max-w-3xl">
        <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
          AUREVIA Edit
        </p>
        <h1 className="mt-1.5 font-serif font-semibold text-3xl sm:text-4xl text-[#111111] text-balance">
          Curated Fragrance Collections
        </h1>
        <p className="mt-3 text-base text-[#525252] leading-relaxed">
          Explore our house edits across Men, Women, Unisex, and curated Combo Packs—available as
          precision glass decants or sealed full bottles.
        </p>
      </div>

      {/* Category Editorial Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {CATEGORIES_META.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <Link
              key={cat.id}
              to={`/shop?category=${encodeURIComponent(cat.id)}`}
              className="group grid grid-cols-1 sm:grid-cols-12 bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl overflow-hidden hover:border-[#111111]/45 transition-colors"
            >
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#F2F0EB]">
                <ResilientImage
                  src={cat.image_url}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#525252]">
                    {cat.subtitle} · {count} {count === 1 ? 'selection' : 'selections'}
                  </p>
                  <h2 className="mt-1.5 font-serif font-semibold text-2xl text-[#111111]">
                    {cat.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#525252] leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-medium text-[#111111]">
                  <span>Explore {cat.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Special Offers Highlight */}
      {specialOffers.length > 0 && (
        <section className="pt-8 border-t border-[#E5E2DC]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#525252]">
                Seasonal Privileges
              </p>
              <h2 className="mt-1 font-serif font-semibold text-2xl sm:text-3xl text-[#111111]">
                Special Offers
              </h2>
            </div>
            <Link
              to="/shop?offers=true"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:opacity-70"
            >
              <span>Filter All Offers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {specialOffers.slice(0, 4).map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Fragrances */}
      {featuredProducts.length > 0 && (
        <section className="pt-8 border-t border-[#E5E2DC]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#525252]">
                House Highlights
              </p>
              <h2 className="mt-1 font-serif font-semibold text-2xl sm:text-3xl text-[#111111]">
                Featured Selections
              </h2>
            </div>
            <Link
              to="/shop?featured=true"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:opacity-70"
            >
              <span>View Featured</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredProducts.slice(0, 4).map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
