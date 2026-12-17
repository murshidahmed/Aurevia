import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES_META } from '../data/seedCatalog';
import { ResilientImage } from './ResilientImage';

export function CategoryGrid() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-12 sm:py-16 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
            Curated Departments
          </p>
          <h2 className="mt-1.5 font-serif font-semibold text-2xl sm:text-3xl text-[#111111] text-balance">
            Shop by Category
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
        >
          <span>View Full Catalogue</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {CATEGORIES_META.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.32, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              to={`/shop?category=${encodeURIComponent(cat.id)}`}
              className="group block bg-[#FFFFFF] border border-[#E5E2DC] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#111111]/45"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F2F0EB]">
                <ResilientImage
                  src={cat.image_url}
                  alt={`${cat.title} Fragrances`}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-3.5 sm:p-4">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#525252] truncate">
                  {cat.subtitle}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <h3 className="font-serif font-semibold text-base sm:text-xl text-[#111111]">
                    {cat.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[#111111]/60 group-hover:translate-x-1 group-hover:text-[#111111] transition-all shrink-0" />
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-[#525252] leading-relaxed line-clamp-2 hidden sm:block">
                  {cat.description}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
