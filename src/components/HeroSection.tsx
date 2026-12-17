import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { BOUTIQUE_IMAGES } from '../data/seedCatalog';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const { settings } = useStore();
  const hasAnnouncement =
    settings.announcement_enabled && Boolean(settings.announcement_text?.trim());

  return (
    <section
      className={`relative flex items-center overflow-hidden bg-[#FAF9F6] border-b border-[#E5E2DC] ${
        hasAnnouncement ? 'hero-viewport-height' : 'hero-viewport-height-no-banner'
      }`}
    >
      {/* Animated Full-Bleed Background Visual */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <motion.div
          initial={shouldReduceMotion ? { scale: 1 } : { scale: 1.05 }}
          animate={
            shouldReduceMotion
              ? { scale: 1 }
              : {
                  scale: [1.05, 1.09, 1.05],
                  x: [0, -8, 0],
                  y: [0, -6, 0],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 15,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          className="absolute inset-0 w-full h-full"
        >
          <ResilientImage
            src={BOUTIQUE_IMAGES.hero}
            alt="AUREVIA signature perfume bottle background"
            priority
            className="block w-full h-full object-cover object-[72%_center] sm:object-[78%_center] lg:object-right opacity-85"
          />
        </motion.div>

        {/* Clean Neutral Alabaster Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF9F6]/92 via-[#FAF9F6]/76 to-[#FAF9F6]/35 lg:from-[#FAF9F6]/95 lg:via-[#FAF9F6]/78 lg:to-[#FAF9F6]/18" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F6]/25 via-transparent to-[#FAF9F6]/35 sm:hidden" />
      </div>

      {/* Editorial Foreground Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 sm:pt-10 sm:pb-28 lg:pt-12 lg:pb-32">
        <div className="max-w-xl text-left w-full">
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#111111]/75 font-medium"
          >
            Scent is memory
          </motion.p>

          <h1
            aria-label="Essence of Every Moment"
            className="mt-2.5 sm:mt-3.5 text-[clamp(2.2rem,4.6vw+0.85rem,4rem)] leading-[1.14] text-[#111111] text-balance"
          >
            <span className="inline-flex flex-wrap gap-x-[0.26em] items-baseline">
              {[
                { word: 'Essence', accent: false },
                { word: 'of', accent: false },
                { word: 'Every', accent: false },
                { word: 'Moment', accent: true },
              ].map((item, idx) => (
                <span key={item.word} className="inline-block overflow-hidden px-1 -mx-1 pb-2 -mb-2">
                  <motion.span
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: '105%' }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.72,
                      delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.09,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block relative font-bold ${
                      item.accent
                        ? 'font-[family-name:var(--font-lobster)] tracking-normal text-[1.06em] pr-1 bg-gradient-to-r from-[#7D5B2B] via-[#BA8D40] to-[#8C662E] bg-clip-text text-transparent'
                        : 'font-[family-name:var(--font-hero-serif)] tracking-[-0.02em] text-[#111111]'
                    }`}
                  >
                    {item.word}
                    {item.accent && (
                      <motion.span
                        aria-hidden="true"
                        initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: 0.65,
                          delay: shouldReduceMotion ? 0 : 0.55,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="block h-[2px] w-full origin-left bg-gradient-to-r from-[#7D5B2B] via-[#BA8D40] to-[#8C662E] mt-0.5"
                      />
                    )}
                  </motion.span>
                </span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: shouldReduceMotion ? 0 : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-[clamp(0.85rem,2.2svh,1.35rem)] text-[clamp(0.95rem,0.9vw+0.7rem,1.125rem)] text-[#111111]/80 leading-relaxed max-w-md sm:max-w-lg"
          >
            Discover exceptional fragrances, thoughtfully curated to make every moment
            unforgettable.
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: shouldReduceMotion ? 0 : 0.52,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-[clamp(1.25rem,3.4svh,2.25rem)] flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5 w-full max-w-xs mx-auto sm:mx-0 sm:max-w-none"
          >
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-[#111111]/35 bg-[#FFFFFF]/80 backdrop-blur-xs text-[#111111] text-xs uppercase tracking-[0.14em] font-medium hover:border-[#111111] hover:bg-[#FFFFFF] transition-all whitespace-nowrap shrink-0"
            >
              Our Story
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
