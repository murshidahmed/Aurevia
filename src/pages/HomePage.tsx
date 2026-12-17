import { motion, useReducedMotion } from 'motion/react';
import { BrandStorySection } from '../components/BrandStorySection';
import { CategoryGrid } from '../components/CategoryGrid';
import { FormatShowcase } from '../components/FormatShowcase';
import { HeroSection } from '../components/HeroSection';

export function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      <HeroSection />
      <CategoryGrid />
      <FormatShowcase />
      <BrandStorySection />
    </motion.div>
  );
}
