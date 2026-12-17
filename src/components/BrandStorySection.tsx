import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BOUTIQUE_IMAGES } from '../data/seedCatalog';
import { ResilientImage } from './ResilientImage';

export function BrandStorySection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E5E2DC] bg-[#FFFFFF]"
        >
          <div className="aspect-[4/3] lg:h-full w-full">
            <ResilientImage
              src={BOUTIQUE_IMAGES.combo}
              alt="AUREVIA fragrance discovery box and atelier vials"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex flex-col justify-center"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
            The AUREVIA Approach
          </p>
          <h2 className="mt-2 font-serif font-semibold text-3xl sm:text-4xl text-[#111111] leading-tight text-balance">
            Thoughtful Discovery Before Commitment
          </h2>

          <p className="mt-5 text-base text-[#111111]/80 leading-relaxed">
            A fragrance reveals its true character over hours, not on a hurried paper strip. AUREVIA
            pairs precision-filled glass decants with full-bottle presentations so you can wear a
            scent from morning warmth to evening dry-down before choosing your signature bottle.
          </p>

          <p className="mt-4 text-base text-[#111111]/80 leading-relaxed">
            Whether you prefer compact 5ml, 8ml, and 10ml travel atomizers, a curated multi-scent
            combo box, or a complete flacon, your bag sends an itemized summary straight to our
            WhatsApp concierge.
          </p>

          <div className="mt-8 pt-6 border-t border-[#E5E2DC] grid grid-cols-3 gap-4">
            <div>
              <p className="font-display font-semibold text-lg sm:text-2xl text-[#111111]">5ml – 10ml</p>
              <p className="mt-1 text-xs text-[#525252]">Glass Travel Decants</p>
            </div>
            <div>
              <p className="font-display font-semibold text-lg sm:text-2xl text-[#111111]">Full Size</p>
              <p className="mt-1 text-xs text-[#525252]">Original Bottles</p>
            </div>
            <div>
              <p className="font-display font-semibold text-lg sm:text-2xl text-[#111111]">Curated</p>
              <p className="mt-1 text-xs text-[#525252]">Value Combo Sets</p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:opacity-70 transition-opacity"
            >
              <span>Read Our Fragrance Philosophy</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
