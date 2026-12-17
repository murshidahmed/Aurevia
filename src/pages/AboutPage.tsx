import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { BOUTIQUE_IMAGES } from '../data/seedCatalog';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function AboutPage() {
  const { settings } = useStore();
  const shouldReduceMotion = useReducedMotion();

  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp_number,
    'Hello AUREVIA Concierge, I would love a personalized fragrance recommendation.'
  );

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14"
    >
      {/* Editorial Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
            Our Story & Philosophy
          </p>
          <h1 className="mt-2 font-serif font-semibold text-3xl sm:text-5xl text-[#111111] leading-tight text-balance">
            Curated Fragrance Discovery, Without Compromise
          </h1>
          <p className="mt-5 text-base text-[#111111]/80 leading-relaxed">
            AUREVIA was created around a simple belief: fine perfume should be experienced on skin
            across an entire day before committing to a full flacon—and every collection should
            offer both accessible travel decants and original full bottles under one roof.
          </p>
          <p className="mt-4 text-base text-[#111111]/80 leading-relaxed">
            Rather than overwhelming shelves with hundreds of indistinguishable listings, we curate
            distinctive compositions across Men, Women, Unisex, and thoughtfully paired Combo
            Packs.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#111111]/35 bg-[#FFFFFF] text-[#111111] text-xs uppercase tracking-[0.14em] font-medium hover:border-[#111111] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Speak with Concierge</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E5E2DC] bg-[#FFFFFF]">
          <div className="aspect-[4/3]">
            <ResilientImage
              src={BOUTIQUE_IMAGES.unisex}
              alt="AUREVIA architectural perfume flacon"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Three Pillars */}
      <div className="pt-12 border-t border-[#E5E2DC] grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-7">
          <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">01 · Perfume Decants</p>
          <h2 className="mt-2 font-serif font-semibold text-xl text-[#111111]">Live With the Scent</h2>
          <p className="mt-3 text-sm text-[#525252] leading-relaxed">
            Available in 5ml, 8ml, and 10ml glass spray atomizers so you can test longevity, sillage,
            and seasonal pairing in real life.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-7">
          <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">02 · Full Bottles</p>
          <h2 className="mt-2 font-serif font-semibold text-xl text-[#111111]">Permanent Signatures</h2>
          <p className="mt-3 text-sm text-[#525252] leading-relaxed">
            Once a fragrance earns its place in your ritual, order its full-bottle presentation with
            transparent pricing and direct concierge support.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-7">
          <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">03 · Combo Packs</p>
          <h2 className="mt-2 font-serif font-semibold text-xl text-[#111111]">Curated Wardrobes</h2>
          <p className="mt-3 text-sm text-[#525252] leading-relaxed">
            Harmonised multi-scent sets crafted for travel, gifting, or building a balanced
            day-to-evening rotation with bundle savings.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
